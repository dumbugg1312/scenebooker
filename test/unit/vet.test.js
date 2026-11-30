'use strict';
// vet.test — vetting a band (design/spec/15-show-flow.md section 2), through SB.Vet and the gate in SB.Mail / SB.Rooms:
//   * three checks, half an hour of tonight each; LISTEN and PAGE answer at once, AROUND the next morning as a message;
//   * the old notebook narrowing still runs (q.vetted LISTEN, CLIP, HISTORY, ASK_AROUND);
//   * no INTERESTED, no TERMS, no BAND_PLAY and no room ask until the band is vetted (NOT_VETTED with a sentence);
//   * known bands (the starting stack, your own band) pass; bad news is found by the full vet and needs { anyway: true };
//   * telling the other bookers lists the band; booking a flagged band anyway costs what BOOK_ANYWAY costs;
//   * a request whose band is being vetted waits C.VETTING.graceDays longer before it lapses.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Week', 'Requests', 'Mail', 'Rooms', 'Shows', 'Bands', 'Harm', 'Notebook'], 'vetting')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config;
  if (!SB.Vet) { t.fail('SB.Vet is not loaded'); return; }

  /* checks are done in the evening, after work (nothing goes on the clock before it): step to Monday's evening */
  function game(seed) {
    const s = H.newGame(SB, { seed: seed, tutorial: false });
    for (let n = 0; n < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); n++) {
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') break;
      if (SB.Week.step(s).ok === false) break;
    }
    return s;
  }
  function request(state, bad, spec) {
    const r = SB.Requests.create(state, Object.assign({ kind: 'COLD', day: state.clock.day, dates: [state.clock.day + 14] }, spec || {}));
    const q = SB.Requests.get(state, r.requestId), b = state.bands[q.bandId];
    b.hid = b.hid || {};
    b.hid.bad = bad === undefined ? null : bad;
    return q;
  }
  const used = state => SB.Week.tonight(state).used;
  function vetAll(state, q) {
    ['LISTEN', 'PAGE', 'AROUND'].forEach(c => SB.Vet.run(state, q.bandId, c, { requestId: q.id }));
    SB.Vet.daily(state, state.clock.day + 1);
  }

  H.section(t, 'the three checks', () => {
    const state = game('vet-checks'), q = request(state);
    let st = SB.Vet.status(state, q.bandId);
    t.eq([st.vetted, st.known, st.left], [false, false, ['LISTEN', 'PAGE', 'AROUND']], 'a new band is not vetted and has three checks left');
    t.eq(C.VETTING.hours, 0.5, 'a check is half an hour');
    const u0 = used(state);
    const l = SB.Vet.run(state, q.bandId, 'LISTEN', { requestId: q.id });
    t.ok(l.ok && typeof l.text === 'string' && l.text.length > 0, 'LISTEN answers at once with a sentence');
    t.near(used(state) - u0, 0.5, 1e-9, 'and spends half an hour of tonight');
    t.ok(typeof q.vetted.LISTEN === 'number', 'the old LISTEN narrowing ran (q.vetted.LISTEN)');
    t.eq(SB.Vet.run(state, q.bandId, 'LISTEN').code, 'ALREADY', 'a check is done once');
    const p = SB.Vet.run(state, q.bandId, 'PAGE', { requestId: q.id });
    t.ok(p.ok && typeof q.vetted.CLIP === 'number' && typeof q.vetted.HISTORY === 'number', 'PAGE runs the old CLIP and HISTORY');
    const a = SB.Vet.run(state, q.bandId, 'AROUND', { requestId: q.id });
    st = SB.Vet.status(state, q.bandId);
    t.ok(a.ok && st.waiting && !st.vetted, 'AROUND sends; the band is not vetted until the answer is back');
    t.eq(SB.Vet.run(state, q.bandId, 'AROUND').code, 'ALREADY', 'and is not asked twice');
    t.eq(SB.Vet.isVetted(state, q.bandId), false, 'isVetted says no while waiting');
    const n0 = state.mail.messages.length;
    const recs = SB.Vet.daily(state, state.clock.day + 1);
    t.ok(state.mail.messages.length === n0 + 1 && recs.some(r => r.t === 'MESSAGE'), 'the answer comes the next morning as a message');
    t.ok(typeof q.vetted.ASK_AROUND === 'number', 'with the old ASK_AROUND narrowing');
    st = SB.Vet.status(state, q.bandId);
    t.eq([st.vetted, st.clear, st.result, st.left], [true, true, 'CLEAR', []], 'all three done and the answer back: vetted and clear');
  });

  H.section(t, 'no time, no check', () => {
    const state = game('vet-time'), q = request(state);
    SB.Week.spend(state, SB.Week.tonight(state).left + SB.Week.tonight(state).stay.left);
    const r = SB.Vet.run(state, q.bandId, 'LISTEN');
    t.eq(r.code, 'NO_TIME', 'a check that does not fit tonight is refused');
    t.eq(SB.Vet.status(state, q.bandId).done.LISTEN, null, 'and nothing is marked');
  });

  H.section(t, 'the gate', () => {
    const state = game('vet-gate'), q = request(state);
    const i = SB.Mail.reply(state, q.id, 'INTERESTED');
    t.eq(i.code, 'NOT_VETTED', 'no INTERESTED reply before vetting');
    t.ok(typeof i.why === 'string' && i.why.indexOf(state.bands[q.bandId].name) >= 0, 'with a sentence naming the band');
    const sh = SB.Shows.create(state, { requestId: q.id });
    t.eq(SB.Mail.reply(state, q.id, 'OFFER', { showId: sh.showId }).code, 'NOT_VETTED', 'no offer (TERMS) before vetting');
    const nShows = Object.keys(state.shows).length;
    const room = Object.keys(state.rooms).filter(id => SB.Rooms.howIn(state, id).ok)[0];
    t.eq(SB.Rooms.askDates(state, room, { showId: sh.showId }).code, 'NOT_VETTED', 'no room ask for the band\'s show before vetting');
    t.eq(Object.keys(state.shows).length, nShows, 'and no extra show is made');
    vetAll(state, q);
    t.ok(SB.Mail.reply(state, q.id, 'INTERESTED').ok, 'once vetted, INTERESTED goes');
    /* a local band not handed over must be vetted before a BAND_PLAY; one from the starting stack need not */
    const stack = Object.keys(state.player.stack);
    const other = SB.Bands.list(state, { local: true, active: true }).filter(id => stack.indexOf(id) < 0 && !state.bands[id].isPlayer)[0];
    if (other) {
      state.bands[other].hid.bad = null;
      t.eq(SB.Mail.ask(state, 'BAND_PLAY', other, { showId: sh.showId, pay: 'FREE', fee: 0, wantSlot: 'OPEN' }).code, 'NOT_VETTED', 'a local band you never had needs vetting too');
    } else t.note('no local band outside the stack');
    t.ok(SB.Vet.status(state, stack[0]).known && SB.Vet.gate(state, stack[0]).ok, 'a band from the starting stack is known');
    t.eq(state.bands[stack[0]].hid.bad, null, 'and is never bad news');
    if (other) {
      state.bands[other].isPlayer = true;
      t.ok(SB.Vet.isVetted(state, other), 'your own band is known');
    }
  });

  H.section(t, 'bad news', () => {
    const state = game('vet-bad'), q = request(state, { kind: 'HATE', via: 'PAGE' }), b = state.bands[q.bandId];
    SB.Vet.run(state, q.bandId, 'LISTEN', { requestId: q.id });
    const p = SB.Vet.run(state, q.bandId, 'PAGE', { requestId: q.id });
    t.ok(p.flag && p.flag.kind === 'HATE' && p.text.length > 0, 'the page check finds it');
    SB.Vet.run(state, q.bandId, 'AROUND', { requestId: q.id });
    SB.Vet.daily(state, state.clock.day + 1);
    const st = SB.Vet.status(state, q.bandId);
    t.eq([st.vetted, st.clear, st.result, st.flag && st.flag.kind], [true, false, 'FLAG', 'HATE'], 'vetted, not clear, flagged');
    t.eq(SB.Mail.reply(state, q.id, 'INTERESTED').code, 'CONFIRM_LIST', 'a flagged band does not go forward without saying so');
    t.ok(SB.Mail.reply(state, q.id, 'INTERESTED', { anyway: true }).ok, 'it goes with { anyway: true }');
    t.ok(typeof b.vet.anyway === 'number', 'and that is remembered');

    /* found by asking around, even when the band is AROUND-only bad */
    const s2 = game('vet-bad2'), q2 = request(s2, { kind: 'THIEF', via: 'AROUND' });
    vetAll(s2, q2);
    t.eq(SB.Vet.status(s2, q2.bandId).flag.kind, 'THIEF', 'the ask-around answer finds the rest');
    const last = s2.mail.messages[s2.mail.messages.length - 1];
    t.ok(last && last.refs.bandId === q2.bandId && last.body.length > 0, 'and says so in the morning message');

    /* telling the other bookers */
    const name0 = state.player.name;
    const w = SB.Vet.warn(state, q.bandId);
    t.ok(w.ok, 'TELL THE OTHER BOOKERS works on a flagged band');
    t.ok(state.player.name > name0, 'a little name');
    t.ok(SB.Harm.flags(state, q.bandId).listed.length > 0, 'the band is on the do-not-book list');
    t.eq(SB.Vet.warn(state, q.bandId).code, 'ALREADY', 'once');
    t.eq(SB.Vet.warn(s2, Object.keys(s2.player.stack)[0]).code, 'INVALID', 'nothing to tell about a clean band');

    /* booked anyway: Harm.onBooked costs it */
    const sh = SB.Shows.create(state, { requestId: q.id });
    SB.Shows.addBand(state, sh.showId, q.bandId, { role: 'TOURING' });
    const recs = SB.Harm.onBooked(state, state.shows[sh.showId]);
    t.ok(recs.length > 0, 'a show with a HATE band booked anyway costs (BOOK_ANYWAY)');
    t.near(SB.Vet.anywayRisk(state, sh.showId), C.VETTING.anyway.incident, 1e-9, 'and carries the added incident risk');
  });

  H.section(t, 'bad news is rolled once, from the seed', () => {
    const a = game('vet-roll'), b = game('vet-roll');
    const ra = SB.Requests.create(a, { kind: 'COLD', day: 0 }), rb = SB.Requests.create(b, { kind: 'COLD', day: 0 });
    const ba = SB.Requests.get(a, ra.requestId).bandId, bb = SB.Requests.get(b, rb.requestId).bandId;
    SB.Vet.ensure(a, ba); SB.Vet.ensure(b, bb);
    t.eq(a.bands[ba].hid.bad, b.bands[bb].hid.bad, 'the same game rolls the same news');
    const before = JSON.stringify(a.bands[ba].hid.bad);
    SB.Vet.ensure(a, ba);
    t.eq(JSON.stringify(a.bands[ba].hid.bad), before, 'and never rolls it again');
    t.eq(C.VETTING.BAD.COLD, 0.07, 'cold asks: 7 percent');
  });

  H.section(t, 'a request waits while its band is vetted', () => {
    const state = game('vet-grace'), q = request(state);
    const by = q.replyBy;
    SB.Requests.daily(state, by + 1);
    t.eq(q.status, 'IGNORED', 'unanswered and unvetted, a request lapses the day after its reply-by');
    const s2 = game('vet-grace'), q2 = request(s2);
    SB.Vet.run(s2, q2.bandId, 'LISTEN', { requestId: q2.id });
    SB.Requests.daily(s2, q2.replyBy + 1);
    t.eq(q2.status, 'NEW', 'with a check done it waits');
    SB.Requests.daily(s2, q2.replyBy + C.VETTING.graceDays + 1);
    t.ok(q2.status === 'IGNORED' || q2.status === 'LAPSED', 'for C.VETTING.graceDays days');
  });

  /* round 3 fix lane "phone": ASK A BOOKER is an ask to a booker in another town (C.WAIT.CONTACT: a day to six, or never).
   * Its silence ends as NO ANSWER, and asking again goes to somebody else; ASK AROUND keeps its promise of the next morning. */
  H.section(t, 'ask a booker: the real window, silence, and someone else', () => {
    const bookerOf = (state, q) => SB.Requests.view(state, q.id).vet.filter(x => x.action === 'ASK_BOOKER')[0];
    /* a game whose request has a booker to ask and (when wanted) a second one after the first goes quiet */
    let pick = null, fallback = null;
    for (let i = 0; i < 80 && !pick; i++) {
      const state = game('vet-booker' + i), q = request(state), v = bookerOf(state, q);
      if (!v.available.ok) continue;
      const first = v.available.contactId, m = SB.Mail.ask(state, 'CONTACT_VET', first, { requestId: q.id }), a = state.asks[m.askId];
      SB.Mail.flush(state, state.clock.day, 'NIGHT');
      a.hid.will = 'SILENT';
      const mid = bookerOf(state, q);
      SB.Mail.deliver(state, a.sentDay + Math.ceil(a.window.hi), 'DAY');
      const waiting = a.status;
      SB.Mail.deliver(state, a.sentDay + Math.ceil(a.window.hi) + 1, 'DAY');
      const rec = { state, q, first, m, a, mid, waiting, v2: bookerOf(state, q) };
      if (rec.v2.available.ok) pick = rec; else if (!fallback) fallback = rec;
    }
    const g = pick || fallback;
    if (!g) { t.note('no contact on their route in 80 tries'); return; }
    t.ok(g.m.ok, 'a booker on their route can be asked');
    t.eq([g.a.window.lo, g.a.window.hi], C.WAIT.CONTACT.days, 'the ask carries the real window (the phone prints its long end)');
    t.ok(!g.mid.available.ok || g.mid.available.contactId !== g.first, 'while one ask is out, the view never offers the same person again');
    t.eq(g.waiting, 'SENT', 'inside the window it is still waiting');
    t.eq([g.a.status, g.a.answer.why], ['NO', 'NO_ANSWER'], 'when the window runs out it is a NO ANSWER');
    const msg = g.state.mail.messages.filter(x => x.refs && x.refs.askId === g.a.id)[0];
    t.ok(msg && msg.noAnswer === true, 'with a message the phone reads as "never wrote back"');
    t.ok(!g.v2.available.ok || g.v2.available.contactId !== g.first, 'ASK SOMEONE ELSE never goes to the person who did not answer');
    if (g.v2.available.ok) {
      const m2 = SB.Mail.ask(g.state, 'CONTACT_VET', g.v2.available.contactId, { requestId: g.q.id });
      t.ok(m2.ok && g.state.asks[m2.askId].toId !== g.first, 'and the second ask goes to a different person');
    } else t.note('nobody else near their route in any of the games tried');
    /* ASK AROUND: the promise of the morning is kept through the real clock */
    const s3 = game('vet-morning'), q3 = request(s3);
    SB.Vet.run(s3, q3.bandId, 'AROUND', { requestId: q3.id });
    const due = s3.bands[q3.bandId].vet.aroundDue;
    for (let n = 0; n < 40 && s3.bands[q3.bandId].vet.aroundDue != null; n++) {
      if (s3.clock.stop && s3.clock.stop.kind === 'EVENING') SB.Week.endNight(s3);
      if (SB.Week.step(s3).ok === false) break;
    }
    t.eq([s3.bands[q3.bandId].vet.aroundDue, s3.bands[q3.bandId].vet.aroundBack], [null, due], 'ask around is answered the next morning, as promised');
  });

  /* round 4 (G16): a clean LISTEN or PAGE reads differently for different bands, the same for one band */
  H.section(t, 'the clean listen is not the same line for every band', () => {
    const state = game('vet-lines'), lines = [], pages = [], ids = [];
    SB.Week.fits = () => ({ ok: true }); SB.Week.spend = () => ({ ok: true });   // this test is about words, not hours
    for (let i = 0; i < 30; i++) {
      const q = request(state), r = SB.Vet.run(state, q.bandId, 'LISTEN', { requestId: q.id }), p = SB.Vet.run(state, q.bandId, 'PAGE', { requestId: q.id });
      t.ok(r.ok && p.ok, 'band ' + i + ' was listened to and looked up');
      lines.push(r.text); pages.push(p.text); ids.push(q.bandId);
    }
    t.ok(new Set(lines).size >= 6, 'thirty clean bands: ' + new Set(lines).size + ' different listen lines (at least six)');
    t.ok(new Set(pages).size >= 3, 'and ' + new Set(pages).size + ' different page lines');
    t.ok(lines.every(x => !/the usual things/i.test(x) && !/[{}]/.test(x)), 'none says "the usual things" or leaves a slot open');
    t.ok(lines.every(x => /about /.test(x)), 'each one says what the songs are about');
    t.ok(lines.every(x => /nothing|none of it|didn't|did not|gave you pause|worr|wince|uneasy|ugly/i.test(x)), 'and each says plainly that nothing worrying turned up');
    let same = 0; for (let i = 1; i < lines.length; i++) if (lines[i] === lines[i - 1]) same++;
    t.eq(same, 0, 'two bands in a row never read the same');
    /* one band, twice: a fresh check of the same band gives the same sentence (it is picked from the band's own seed) */
    [0, 7, 19].forEach(i => {
      const b = state.bands[ids[i]];
      b.vet.LISTEN = null; b.vet.said = {}; Object.keys(state.requests).forEach(k => { if (state.requests[k].bandId === ids[i]) state.requests[k].vetted = {}; });
      const again = SB.Vet.run(state, ids[i], 'LISTEN'); if (!again.ok) t.note(JSON.stringify(again));
      t.eq(again.text, lines[i], 'the same band gives the same listen line again (band ' + i + ')');
    });
  });

  H.section(t, 'an old save', () => {
    const state = game('vet-old'), q = request(state);
    q.status = 'NEGOTIATING';
    delete state.bands[q.bandId].vet;
    t.ok(SB.Vet.isVetted(state, q.bandId), 'a band already in talks before vetting was mandatory counts as known');
    const q2 = request(state);
    q2.vetted = { LISTEN: 0, CLIP: 0, HISTORY: 0, ASK_AROUND: 0 };
    t.ok(SB.Vet.status(state, q2.bandId).vetted, 'the old vetting actions count');
  });

  H.section(t, 'rungs show vetting from the first show', () => {
    if (!SB.Rungs || !SB.Rungs.shows) { t.note('no Rungs'); return; }
    const state = game('vet-rungs');
    state.settings.ladder = true;
    t.ok(SB.Rungs.shows(state, 'vetButtons') !== false, 'vetButtons is not hidden on show one');
  });
};
