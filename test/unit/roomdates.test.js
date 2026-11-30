'use strict';
// roomdates.test — asking rooms about dates on the phone (design/spec/15-show-flow.md section 3) and the lead mix:
//   * E.ASK.ROOM_DATES through Rooms.askDates: one message, half an hour; a first ask for a request's show makes the draft
//     and marks the request answered (REPLIED, reply-by + 7) at no extra cost; a local show starts from a list of days;
//   * the answer comes the next morning at the earliest, lists the open nights with the terms and the room's needs,
//     and stands C.VENUE.offerDays; other bookers' nights are never offered;
//   * TAKE books the night at once, or holds it until the room has what it wanted; taking one night lets the others go;
//   * calendar rooms show a public calendar; Rooms.askable lists the rooms for the phone;
//   * TELL THEM IT'S ON sends the band's own ask once the night is booked;
//   * requests arrive in the lead mix, never under C.VENUE.minLead days out; rescues are always SHORT.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Week', 'Requests', 'Mail', 'Rooms', 'Shows', 'Bands'], 'room dates')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config;
  if (!SB.Rooms.askDates) { t.fail('Rooms.askDates is missing'); return; }

  /* asks are written in the evening, after work (nothing goes on the clock before it): step to Monday's evening */
  function game(seed) {
    const s = H.newGame(SB, { seed: seed, tutorial: false });
    for (let n = 0; n < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); n++) {
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') break;
      if (SB.Week.step(s).ok === false) break;
    }
    return s;
  }
  function request(state, days) {
    const r = SB.Requests.create(state, { kind: 'COLD', day: state.clock.day, dates: days });
    const q = SB.Requests.get(state, r.requestId);
    SB.Vet.markKnown(state, q.bandId);
    return q;
  }
  const byKind = (state, kind) => Object.keys(state.rooms).filter(id => state.rooms[id].kind === kind && state.rooms[id].zoneId === 'city' && state.rooms[id].open);
  function friendly(state, id) { state.rooms[id].ownerRel = 90; delete state.rooms[id].calendar; return id; }
  function answer(state, askId) {
    const a = state.asks[askId];
    SB.Mail.flush(state, state.clock.day, 'NIGHT');
    SB.Mail.deliver(state, a.hid.answerDay);
    return a;
  }
  const used = state => SB.Week.tonight(state).used;

  H.section(t, 'ask a room, the request is answered', () => {
    const state = game('rd-ask'), d = state.clock.day + 14, q = request(state, [d, d + 1]);
    const house = friendly(state, byKind(state, 'HOUSE')[0]);
    const by0 = q.replyBy, u0 = used(state);
    const r = SB.Rooms.askDates(state, house, { requestId: q.id });
    t.ok(r.ok && r.showId && state.shows[r.showId].status === 'DRAFT', 'asking a room makes the draft show');
    t.eq(state.asks[r.askId].kind, 'ROOM_DATES', 'through a ROOM_DATES ask');
    t.near(used(state) - u0, C.MAIL.hours, 1e-9, 'one message, half an hour, nothing more for answering the band');
    t.eq([q.status, q.replyBy], ['REPLIED', by0 + 7], 'the request is answered and the band waits 7 days more');
    t.eq(state.asks[r.askId].payload.days, [d, d + 1], 'the band\'s dates are the nights asked about');
    t.eq(SB.Rooms.askDates(state, house, { requestId: q.id }).code, 'ALREADY', 'the same room is not asked twice for one show');
    const a = answer(state, r.askId);
    t.eq(a.hid.answerDay, state.clock.day, 'a house host answers the same night (C.WAIT.HOST is 0 days)');
    t.eq(a.status, 'YES', 'the room has nights');
    t.eq(a.offer.open, [d, d + 1], 'it lists the open nights');
    t.eq(a.offer.until, state.clock.day + C.VENUE.offerDays, 'and the offer stands C.VENUE.offerDays');
    const msg = state.mail.messages.filter(m => m.refs.askId === a.id)[0];
    t.ok(msg && msg.needs && msg.body.length > 0, 'it is a message that wants an answer');
    t.eq(SB.Rooms.offers(state, r.showId).length, 1, 'Rooms.offers lists it');
    /* a bar or a hall still answers the next morning at the earliest */
    const bar = friendly(state, byKind(state, 'BAR')[0]), r2 = SB.Rooms.askDates(state, bar, { showId: r.showId });
    if (r2 && r2.ok !== false) {
      const a2 = answer(state, r2.askId);
      t.ok(a2.hid.answerDay >= state.clock.day + 1, 'a bar answers the next morning at the earliest');
    }
  });

  H.section(t, 'refusals', () => {
    const state = game('rd-refuse'), house = friendly(state, byKind(state, 'HOUSE')[0]);
    t.eq(SB.Rooms.askDates(state, house, { days: [state.clock.day + 3] }).code, 'WINDOW', 'a local show needs C.VENUE.minLead days');
    t.eq(SB.Rooms.askDates(state, house, { days: [] }).code, 'INVALID', 'no nights, no ask');
    const cold = byKind(state, 'HALL')[0];
    state.rooms[cold].ownerRel = 0;
    t.eq(SB.Rooms.askDates(state, cold, { days: [state.clock.day + 20] }).code, 'RELATIONSHIP', 'a room that does not know you yet says why');
  });

  H.section(t, 'a local show from a list of days', () => {
    const state = game('rd-local'), house = friendly(state, byKind(state, 'HOUSE')[0]), d = state.clock.day + 10;
    const r = SB.Rooms.askDates(state, house, { days: [d + 1, d] });
    t.ok(r.ok, 'a show with no request is asked about from its days');
    const s = state.shows[r.showId];
    t.eq([s.requestId, s.day, s.askDays], [null, d, [d, d + 1]], 'Shows.create { own, days } sits on the first day and keeps the list');
  });

  H.section(t, 'take: booked at once, the others let go', () => {
    const state = game('rd-take'), d = state.clock.day + 15, q = request(state, [d, d + 1]);
    const house = friendly(state, byKind(state, 'HOUSE')[0]), bar = friendly(state, byKind(state, 'BAR')[0]);
    const r1 = SB.Rooms.askDates(state, house, { requestId: q.id });
    const r2 = SB.Rooms.askDates(state, bar, { showId: r1.showId });
    t.ok(r2.ok, 'a second room for the same show');
    /* another booker holds one of the nights at the bar: it is not offered */
    state.rooms[bar].calendar = { [d + 1]: { state: 'HELD', holds: [{ by: 'b-other', state: 'SOFT', since: 0, expires: null, showId: 'o-x' }] } };
    SB.Mail.flush(state, state.clock.day, 'NIGHT');
    SB.Mail.deliver(state, Math.max(state.asks[r1.askId].hid.answerDay, state.asks[r2.askId].hid.answerDay));
    t.eq(state.asks[r2.askId].offer && state.asks[r2.askId].offer.open, [d], 'a night another booker has is simply not offered');
    const u0 = used(state);
    const tk = SB.Rooms.take(state, house, r1.showId, d + 1);
    const s = state.shows[r1.showId];
    t.ok(tk.ok && tk.booked, 'TAKE books the night when the room wants nothing first');
    t.eq([s.status, s.roomId, s.day], ['CONFIRMED', house, d + 1], 'the show is booked there, that night');
    t.near(used(state) - u0, C.MAIL.hours, 1e-9, 'half an hour');
    t.eq(state.asks[r2.askId].offer.status, 'DROPPED', 'the other room\'s offer is let go');
    t.eq(state.rooms[house].calendar[d + 1].holds[0].state, 'CONFIRMED', 'the calendar says so');
    t.eq(SB.Rooms.take(state, bar, r1.showId, d).code, 'ALREADY', 'a booked show takes no second room');
    /* tell the band */
    const tell = SB.Mail.tellBand(state, q.id);
    t.ok(tell.ok && state.asks[tell.askId].kind === 'TERMS', 'TELL THEM IT\'S ON sends the band\'s own ask');
    t.eq(state.asks[tell.askId].payload.date, d + 1, 'with the date');
  });

  H.section(t, 'take: held until the room has what it wants', () => {
    const state = game('rd-held'), d = state.clock.day + 16, q = request(state, [d]);
    const bar = friendly(state, byKind(state, 'BAR')[0]);
    const r = SB.Rooms.askDates(state, bar, { requestId: q.id });
    t.eq(SB.Mail.tellBand(state, q.id).code, 'NEEDS', 'no telling the band before a room is booked');
    answer(state, r.askId);
    const tk = SB.Rooms.take(state, bar, r.showId, d);
    t.ok(tk.ok && tk.held && !tk.booked && tk.needs.length > 0, 'a room that wants something first keeps the night and says what');
    t.eq(state.shows[r.showId].status, 'DRAFT', 'the show is not booked yet');
    t.eq(state.shows[r.showId].roomId, bar, 'but it is at that room');
    const sec = Object.keys(state.people)[0];
    SB.Shows.assignCrew(state, r.showId, 'security', sec);
    state.money.fund = 5000; state.money.bank = 5000;
    SB.Rooms.daily(state, state.clock.day);
    const unmet = SB.Rooms.terms(state, bar, r.showId).needs.filter(n => !n.met).map(n => n.k);
    t.ok(state.shows[r.showId].status === 'CONFIRMED' || unmet.length > 0, 'the day it has what it wanted, it is booked (unmet: ' + unmet.join(',') + ')');
  });

  H.section(t, 'pass, lapse, gone', () => {
    const state = game('rd-pass'), d = state.clock.day + 15, q = request(state, [d]);
    const house = friendly(state, byKind(state, 'HOUSE')[0]);
    const r = SB.Rooms.askDates(state, house, { requestId: q.id });
    const a = answer(state, r.askId);
    t.ok(SB.Rooms.passOffer(state, house, r.showId).ok && a.offer.status === 'PASSED', 'PASS answers the offer with a no');
    t.eq(SB.Rooms.take(state, house, r.showId, d).code, 'INVALID', 'a passed night cannot be taken');
    const s2 = game('rd-lapse'), q2 = request(s2, [d]), h2 = friendly(s2, byKind(s2, 'HOUSE')[0]);
    const r2 = SB.Rooms.askDates(s2, h2, { requestId: q2.id });
    const a2 = answer(s2, r2.askId);
    SB.Rooms.daily(s2, a2.offer.until + 1);
    t.eq(a2.offer.status, 'LAPSED', 'an offer not taken lapses after C.VENUE.offerDays');
    const s3 = game('rd-gone'), q3 = request(s3, [d]), h3 = friendly(s3, byKind(s3, 'HOUSE')[0]);
    const r3 = SB.Rooms.askDates(s3, h3, { requestId: q3.id });
    answer(s3, r3.askId);
    s3.rooms[h3].calendar = { [d]: { state: 'CONFIRMED', holds: [{ by: 'b-other', state: 'CONFIRMED', since: 0, expires: null, showId: 'o-y' }] } };
    const g = SB.Rooms.take(s3, h3, r3.showId, d);
    t.ok(g.code === 'TAKEN' && g.why.length > 0, 'a night somebody took meanwhile: the refusal says so');
  });

  H.section(t, 'calendars and the room list', () => {
    const state = game('rd-cal');
    const house = byKind(state, 'HOUSE')[0], bar = byKind(state, 'BAR')[0];
    t.eq([SB.Rooms.hasCalendar(state, bar), SB.Rooms.hasCalendar(state, house)], [true, false], 'a bar has a calendar, a house does not');
    t.eq(SB.Rooms.publicCalendar(state, house), [], 'a house has no public calendar: you text the person');
    const cal = SB.Rooms.publicCalendar(state, bar);
    t.eq(cal.length, C.VENUE.calendarDays, 'a calendar room shows C.VENUE.calendarDays nights');
    t.ok(cal.every(x => typeof x.day === 'number' && typeof x.open === 'boolean' && typeof x.label === 'string'), 'each { day, open, label }');
    const d = state.clock.day + 9;
    state.rooms[bar].ownerRel = 0;
    state.rooms[bar].calendar = { [d]: { state: 'CONFIRMED', holds: [{ by: 'b-other', state: 'CONFIRMED', since: 0, expires: null, showId: 'o-z' }] } };
    t.eq(SB.Rooms.publicCalendar(state, bar, d, d)[0].open, false, 'taken nights show whoever you are');
    const list = SB.Rooms.askable(state, null);
    t.ok(list.length > 0 && list.every(x => 'roomId' in x && 'costLine' in x && 'contactName' in x && 'hasCalendar' in x && 'canAsk' in x && 'why' in x && 'warning' in x),
         'Rooms.askable gives the phone its list');
    t.ok(list.filter(x => !x.canAsk).every(x => typeof x.why === 'string'), 'a room you cannot ask says why');
  });

  H.section(t, 'the old hold flow still works', () => {
    const state = game('rd-old'), d = state.clock.day + 20, q = request(state, [d]);
    const house = friendly(state, byKind(state, 'HOUSE')[0]);
    const sh = SB.Shows.create(state, { requestId: q.id });
    const a = SB.Mail.ask(state, 'ROOM_HOLD', house, { showId: sh.showId, day: d });
    t.ok(a.ok, 'a ROOM_HOLD ask is still accepted');
  });

  H.section(t, 'the lead mix', () => {
    const state = game('rd-lead'), outs = [], rescues = [];
    for (let i = 0; i < 120; i++) {
      const r = SB.Requests.create(state, { kind: 'COLD', day: 0 });
      outs.push(SB.Requests.get(state, r.requestId).dates[0]);
    }
    for (let i = 0; i < 20; i++) {
      const r = SB.Requests.create(state, { kind: 'RESCUE', day: 0 });
      rescues.push(SB.Requests.get(state, r.requestId).dates[0]);
    }
    t.ok(outs.every(x => x >= C.VENUE.minLead), 'no request asks for a night under C.VENUE.minLead days out');
    t.ok(outs.some(x => x <= C.LEAD.BANDS.SHORT[1]) && outs.some(x => x > C.LEAD.BANDS.NORMAL[1]), 'short and far asks both turn up');
    const normal = outs.filter(x => x >= C.LEAD.BANDS.NORMAL[0] && x <= C.LEAD.BANDS.NORMAL[1]).length / outs.length;
    t.ok(normal > 0.3 && normal < 0.7, 'about half are NORMAL (' + normal.toFixed(2) + ')');
    t.ok(rescues.every(x => x >= C.LEAD.BANDS.SHORT[0] && x <= C.LEAD.BANDS.SHORT[1]), 'rescues are always SHORT');
  });

  /* round 3 fix lane "phone": a request never offers a night inside the minimum lead, even with a scripted short lead */
  H.section(t, 'a scripted short lead is held to the minimum lead', () => {
    const state = game('rd-minlead');
    const specs = [{ kind: 'RESCUE', lead: [5, 6] }, { kind: 'COLD', lead: [3, 4] }, { kind: 'COLD', lead: [5, 6], calendar: 'ANY' }, { kind: 'COLD', lead: [6, 9], calendar: 'ANY' }];
    let bad = null, n = 0;
    for (let i = 0; i < 40; i++) specs.forEach(sp => {
      const day = state.clock.day + (i % 9), r = SB.Requests.create(state, Object.assign({ day: day }, sp)), q = SB.Requests.get(state, r.requestId);
      n++;
      if (q.dates[0] - day < C.VENUE.minLead && !bad) bad = { spec: sp, day: day, dates: q.dates };
    });
    t.ok(!bad, 'no scripted lead puts a night under C.VENUE.minLead days out (' + n + ' made)' + (bad ? ' ' + JSON.stringify(bad) : ''));
  });

  H.section(t, 'a night too soon to ask about is marked, and the phone is told the first night', () => {
    const state = game('rd-soon'), d = state.clock.day + 14, q = request(state, [d, d + 1, d + 2]);
    const v0 = SB.Requests.view(state, q.id);
    t.eq(v0.earliest, Math.max(state.clock.day + 2, q.day + C.VENUE.minLead), 'the view says the first night a room can be asked about');
    t.ok(v0.dates.every(x => x.soon === false), 'nothing is too soon a fortnight out');
    state.clock.day = d - 1;
    const v1 = SB.Requests.view(state, q.id);
    t.eq([v1.earliest, v1.dates.map(x => x.soon)], [d + 1, [true, false, false]], 'the day before their first night, that night is marked too soon and the later ones are not');
    t.eq(SB.Requests.earliest(state, null), state.clock.day + C.VENUE.minLead, 'a show of your own needs the whole minimum lead');
    state.clock.day = d - 10;
    const house = friendly(state, byKind(state, 'HOUSE')[0]);
    t.ok(SB.Rooms.askDates(state, house, { requestId: q.id, days: [d] }).ok, 'a night the view does not mark is one the room accepts');
  });
};
