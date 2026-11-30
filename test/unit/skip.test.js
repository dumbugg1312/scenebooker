'use strict';
// skip.test — where a skip really stops, what the nights said, one name for a show, the post on the day (round 3, lane w1-time):
//   * Week.skipPlan is null when nothing is quiet, names the day the next thing lands, and stops at the week's last evening when
//     that thing lands after the week closes;
//   * why and showDay are right for a show three days out, and for an answer on its way;
//   * Week.nightLines returns plain sentences for what the week's log says happened on a day;
//   * every skipped night says one true thing (round 4, Q8, G15): a night with no news gets exactly one fallback line (another
//     show in town, else what a helper did, else the shift or the day off and whether anybody wrote), never "nothing";
//   * Jobs.showName is the band the flyer's headline names; Jobs.dayOf finds the post on the day of a show.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Week', 'Jobs', 'Mail'], 'the skip plan')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });

  function toEvening(s) {
    for (let g = 0; g < 80; g++) {
      const st = s.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(s);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      else if (r.stop && r.stop.kind === 'SHOW_NIGHT') SB.Night.auto(s, r.stop.showId, { settle: 'FAIR' });
      else if (r.stop && r.stop.kind === 'END_OF_WEEK') return r.stop;
    }
    return null;
  }
  /* a quiet first evening: nothing waits on the player, nothing is booked */
  function quietGame(seed) {
    const s = H.newGame(SB, { seed: seed, tutorial: false });
    toEvening(s);
    Object.keys(s.requests || {}).forEach(k => { s.requests[k].status = 'PASSED'; });
    return s;
  }
  function addShow(s, id, day) {
    const bands = Object.keys(s.bands).slice(0, 2), room = Object.keys(s.rooms)[0];
    s.shows[id] = { id: id, status: 'CONFIRMED', by: 'player', day: day, roomId: room, zoneId: s.rooms[room].zoneId,
                    bill: { slots: bands.map(b => ({ bandId: b, role: 'LOCAL' })), locked: false }, jobs: [] };
  }

  H.section(t, 'nothing is quiet', () => {
    const s = quietGame('skip-none');
    t.eq(SB.Week.quiet(s), null, 'with nothing booked and nothing out there is no waiting night');
    t.eq(SB.Week.skipPlan(s), null, 'so there is no skip plan');
  });

  H.section(t, 'a show three days out', () => {
    const s = quietGame('skip-show'), today = s.clock.day;
    addShow(s, 'sk1', today + 3);
    const q = SB.Week.quiet(s), p = SB.Week.skipPlan(s);
    t.ok(q && p, 'the evening is quiet and there is a plan');
    t.eq(p.day, q.day, 'day is quiet\'s day');
    t.eq(p.stopDay, today + 3, 'the skip stops on the show\'s day');
    t.eq(p.why, 'SHOW', 'because of the show');
    t.eq(p.showDay, today + 3, 'showDay is the show\'s day');
    t.eq(p.nights, 3, 'three nights play');
  });

  H.section(t, 'the thing lands after the week closes', () => {
    const s = quietGame('skip-week'), today = s.clock.day, weekEnd = s.clock.week * 7 + 6;
    addShow(s, 'sk2', weekEnd + 6);
    const q = SB.Week.quiet(s), p = SB.Week.skipPlan(s);
    t.eq(p.day, q.day, 'day is still the day the show lands');
    t.eq(p.stopDay, weekEnd, 'the skip really stops at the week\'s last evening');
    t.eq(p.why, 'WEEK_END', 'and says the week ends first');
    t.eq(p.showDay, weekEnd + 6, 'the show is still named');
    t.eq(p.nights, weekEnd - today + 1, 'the last night, which closes the week, is counted');
    // the plan is what the real skip does: night after night until the week closes
    let guard = 0;
    while (s.clock.stop && s.clock.stop.kind === 'EVENING' && guard++ < 12) {
      SB.Week.endNight(s);
      for (let g = 0; g < 60 && s.clock.phase === 'PLAY' && !s.clock.stop; g++) SB.Week.step(s);
    }
    t.eq(s.clock.stop && s.clock.stop.kind, 'END_OF_WEEK', 'the loop ends at the week close');
    t.eq(s.clock.day, weekEnd, 'on the last day of the week');
  });

  H.section(t, 'an answer on its way', () => {
    const s = quietGame('skip-answer'), today = s.clock.day, band = Object.keys(s.bands)[0];
    s.asks = s.asks || {};
    s.asks.ska = { id: 'ska', kind: 'BAND_PLAY', status: 'YES', showId: null, toId: band, answer: { status: 'YES', day: today + 4 } };
    const p = SB.Week.skipPlan(s);
    t.ok(p, 'an answer due on a later day is a waiting night');
    t.eq(p.stopDay, today + 4, 'the skip stops the day it comes');
    t.eq(p.why, 'ANSWER', 'because of the answer');
    t.eq(p.showDay, null, 'no show of the player\'s is ahead');
  });

  H.section(t, 'what the nights said', () => {
    const s = quietGame('skip-lines'), d = s.clock.day + 1;
    t.eq(SB.Week.nightLines(s, d + 40), [], 'a day with nothing in the log gives no lines');
    const log = s.week.log;
    log.push({ t: 'ASK_ANSWERED', day: d, kind: 'BAND_PLAY', status: 'YES', toName: 'The Gaskets', n: 900 });
    log.push({ t: 'ASK_ANSWERED', day: d, kind: 'BAND_PLAY', status: 'NO', toName: 'Soft Hands', n: 901 });
    log.push({ t: 'ASK_ANSWERED', day: d, kind: 'BAND_PLAY', status: 'NO', silent: true, toName: 'Tin Roof', n: 902 });
    log.push({ t: 'ASK_ANSWERED', day: d, kind: 'ROOM_HOLD', status: 'YES', toName: 'The Hall', n: 903 });
    log.push({ t: 'MESSAGE', day: d, kind: 'REQUEST', fromName: 'Lantern Kids', n: 904 });
    log.push({ t: 'REQUEST_GONE', day: d, why: 'LAPSED', n: 905 });
    log.push({ t: 'ASK_ANSWERED', day: d + 1, kind: 'BAND_PLAY', status: 'YES', toName: 'Next Day', n: 906 });
    const lines = SB.Week.nightLines(s, d);
    t.eq(lines.length, 6, 'a line for each thing that happened on the day, none from another day');
    t.ok(lines.every(x => typeof x === 'string' && x.length > 0 && !/[{}]/.test(x)), 'plain sentences with no slots left in them');
    t.ok(lines.some(x => /The Gaskets/.test(x) && /yes/.test(x)), 'a band\'s yes names the band');
    t.ok(lines.some(x => /Tin Roof never wrote back/.test(x)), 'a silence says so');
    t.ok(lines.some(x => /Lantern Kids/.test(x)), 'a request that arrived names who wrote');
    t.ok(!lines.some(x => /Next Day/.test(x)), 'the next day\'s news is not here');
  });

  H.section(t, 'every skipped night says one true thing', () => {
    /* a week played to Saturday evening (the first day off), then the days under test wiped of news so only the fallback speaks */
    const s = quietGame('skip-quiet');
    let g = 0;
    while (s.clock.stop && s.clock.stop.kind === 'EVENING' && s.clock.day < 5 && g++ < 12) { SB.Week.endNight(s); toEvening(s); }
    const today = s.clock.day, W = s.week;
    t.eq([today, s.clock.stop && s.clock.stop.kind], [5, 'EVENING'], 'played to Saturday evening');
    t.eq([!!W.shifts[2], !!W.shifts[5]], [true, false], 'Wednesday is a shift and Saturday is off');
    const wipe = d => {
      W.log = W.log.filter(r => !r || r.day !== d);
      s.mail.messages = (s.mail.messages || []).filter(m => !m || m.day !== d);
      s.otherShows = (s.otherShows || []).filter(o => !o || o.day !== d);
    };
    [2, 3, 5].forEach(wipe);
    const work = SB.Week.nightLines(s, 2), off = SB.Week.nightLines(s, 5);
    t.eq(work.length, 1, 'a quiet night returns exactly one line');
    t.ok(work.concat(off).every(x => typeof x === 'string' && x.length > 0 && !/nothing/i.test(x) && !/[{}]/.test(x)), 'with no "nothing" in it and no slot left open ("' + work[0] + '" / "' + off[0] + '")');
    t.eq(work[0], 'You worked your shift, and nobody wrote.', 'a work day says the shift, and that nobody wrote');
    t.eq(off, ['A day off, and nobody wrote.'], 'a day off says so');
    t.ok(work[0] !== off[0], 'the two differ');
    t.eq(SB.Week.nightLines(s, 2), work, 'asked again it says the same thing');
    /* a shift torn off is a day off: the same source the clock's schedule reads */
    W.dropped.push(3);
    t.eq(SB.Week.nightLines(s, 3), ['A day off, and nobody wrote.'], 'a dropped shift reads as a day off');
    W.dropped.pop();
    t.eq(SB.Week.nightLines(s, 3), ['You worked your shift, and nobody wrote.'], 'and put back it is a shift again');

    /* news wins: the answer's own line, and no fallback beside it */
    W.log.push({ t: 'ASK_ANSWERED', day: 2, kind: 'BAND_PLAY', status: 'YES', toName: 'The Gaskets', n: 950 });
    t.eq(SB.Week.nightLines(s, 2), ['The Gaskets said yes.'], 'a night with an answer returns the answer line and no fallback');
    wipe(2);

    /* a message of another kind that day: "nobody wrote" would be untrue */
    s.mail.messages.push({ id: 'mq1', kind: 'BAND', fromName: 'Tin Roof', subject: '', body: '', day: 2, read: false, needs: false, refs: {} });
    t.eq(SB.Week.nightLines(s, 2), ['You worked your shift, and Tin Roof wrote.'], 'when somebody did write, the line says who');
    wipe(2);

    /* a helper did a job of your show that day: their own line */
    addShow(s, 'skq', today + 3);
    W.log.push({ t: 'HELPER_REPORT', day: 2, showId: 'skq', text: 'Dee put the flyers up downtown for you.', jobId: 'jx', n: 951 });
    t.eq(SB.Week.nightLines(s, 2), ['Dee put the flyers up downtown for you.'], 'a job a helper did that day is the line');
    W.log.push({ t: 'HELPER_REPORT', day: 3, showId: 'skq', text: 'x', outcome: 'NOT_DONE_SILENT', jobId: 'jy', n: 952 });
    t.eq(SB.Week.nightLines(s, 3), ['You worked your shift, and nobody wrote.'], 'a helper who quietly did not do it is not news you have');

    /* another show in town that night comes first */
    const room = Object.keys(s.rooms)[0], band = Object.keys(s.bands)[0];
    s.otherShows.push({ id: 'oq1', bookerId: null, roomId: room, zoneId: s.rooms[room].zoneId || 'city', day: 2, slot: 'EVENING', bands: [band], genres: [], status: 'CONFIRMED', touring: false });
    t.eq(SB.Week.nightLines(s, 2), [s.bands[band].name + ' played ' + s.rooms[room].name + '.'], 'another show in town that night is said first, with a band and the room');
    s.otherShows[s.otherShows.length - 1].bands = [];
    t.eq(SB.Week.nightLines(s, 2), ['There was a show at ' + s.rooms[room].name + '.'], 'with no band known by name it names the room');
    s.otherShows[s.otherShows.length - 1].status = 'HELD';
    t.eq(SB.Week.nightLines(s, 2), ['Dee put the flyers up downtown for you.'], 'a night that was only held is not a show that happened');
    wipe(2);
    s.otherShows.push({ id: 'oq2', bookerId: null, roomId: room, zoneId: 'city', day: today, slot: 'EVENING', bands: [band], genres: [], status: 'CONFIRMED', touring: false });
    t.eq(SB.Week.nightLines(s, today), ['A day off, and nobody wrote.'], 'tonight\'s show across town has not played yet, so it is not said to have');

    /* no line is invented for a day the week has not reached or no longer holds */
    t.eq(SB.Week.nightLines(s, today + 1), [], 'tomorrow has nothing to tell yet');
    t.eq(SB.Week.nightLines(s, -1), [], 'a day before this week gives no lines');
    t.eq(SB.Week.nightLines(s, today + 40), [], 'nor does a day far ahead');
    for (let d = s.clock.week * 7; d <= today; d++) t.ok(SB.Week.nightLines(s, d).length >= 1, 'day ' + d + ' of this week has at least one line');
    const before = JSON.stringify(s); SB.Week.nightLines(s, 2); SB.Week.nightLines(s, 5);
    t.eq(JSON.stringify(s), before, 'nightLines only reads');
  });

  H.section(t, 'one name for a show, and the post on the day', () => {
    const f = golden.build(SB, { notebook: true });
    const spec = SB.Jobs.flyerSpec(f.state, 's1');
    t.eq(SB.Jobs.showName(f.state, f.show), spec.billing[0].name, 'the show\'s name is the flyer\'s headline band');
    t.eq(SB.Jobs.showName(f.state, 's1'), spec.billing[0].name, 'a show id reads the same');
    f.show.bill.billing = f.show.bill.slots.map(x => x.bandId);     // the player put the opener first
    t.eq(SB.Jobs.showName(f.state, f.show), SB.Jobs.flyerSpec(f.state, 's1').billing[0].name, 'it follows the billing order the player sets');
    t.eq(SB.Jobs.dayOf(f.state, 's1'), null, 'a show with no post on the day in its jobs has none to offer');
    SB.Jobs.ensure(f.state, 's1');
    const d = SB.Jobs.dayOf(f.state, 's1');
    t.ok(d && typeof d.jobId === 'string' && typeof d.done === 'boolean' && typeof d.can === 'boolean' && typeof d.hours === 'number', 'the post on the day is { jobId, done, can, hours }');
    t.eq(f.state.jobs[d.jobId].type, 'DAY_OF_POST', 'jobId is the day-of post');
    t.eq(d.can, false, 'with the announcement not made it cannot go up');
    t.eq(d.why, 'NEEDS', 'and says it waits on the announcement');
    f.show.jobs.forEach(id => { const j = f.state.jobs[id]; if (j.type === 'ANNOUNCE') j.status = 'DONE'; });
    const d2 = SB.Jobs.dayOf(f.state, 's1');
    t.eq([d2.can, d2.done], [true, true], 'once announced the promised post is ticked and can be kept');
    SB.Jobs.promise(f.state, d.jobId, false);
    const d3 = SB.Jobs.dayOf(f.state, 's1');
    t.eq([d3.can, d3.done], [true, false], 'unticked it is offered');
    SB.Jobs.promise(f.state, d.jobId, true);
    t.eq(SB.Jobs.dayOf(f.state, 's1').done, true, 'ticked again it is done');
    f.show.status = 'PLAYED';
    t.eq(SB.Jobs.dayOf(f.state, 's1'), null, 'a played show has none');
  });
};
