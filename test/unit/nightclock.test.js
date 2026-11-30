'use strict';
// nightclock.test — the night clock (design/spec/10-night-clock.md), through the public functions only:
//   * a work day leaves 4 hours and a day off 10, as one pool; the costs are the ones the user set; a new game is in play from day 0;
//   * Week.doNow resolves a job on the spot and takes its hours off tonight; it is refused before its needs, past its window, once the
//     night is called, and when it does not fit tonight plus the stay-up hour (NO_TIME, with what it takes and what is left);
//   * a message takes half an hour of the evening it is written; taking it back the same evening gives the time back; the evening send
//     costs nothing more;
//   * staying up adds stress and makes tomorrow that much shorter, and a record says so;
//   * a job handed to a helper costs only the half hour of asking, and is done when the night is called;
//   * a burnt-out day has no evening;
//   * Week.crunch names a due day with more work than hours;
//   * the guided first show (spec 15 order): WORD names a job to do tonight on the to-do list, and it turns to waiting (call it a
//     night) when tonight is used up; the show itself is on its night with the evening reserved.
const H = require('../helpers.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Shows', 'Jobs', 'Mail', 'Money', 'Stress', 'WorldGen', 'Director', 'Requests', 'Rooms', 'Bands', 'People', 'Notebook', 'Tutorial', 'Night'];
  if (!H.needs(t, NEED, 'the night clock')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const C = SB.Config;
  const ok = r => r && r.ok !== false;
  function openingRequest(state) {
    const ids = SB.Requests.list(state, { status: 'NEW' }), first = state.director && state.director.firstRequestId;
    const qs = ids.map(id => SB.Requests.get(state, id));
    return qs.filter(q => q.id === first)[0] || qs.filter(q => q.kind === 'SWAP')[0] || null;
  }
  function draftShow(state) {
    const q = openingRequest(state); if (!q) return null;
    const r = SB.Shows.create(state, { requestId: q.id });
    return ok(r) ? { showId: r.showId, request: q } : null;
  }

  /* ---- the night clock (design/spec/10-night-clock.md) ---- */
  const tonight = state => SB.Week.tonight(state);
  // step until the day reaches its evening (or something else stops it); answers decisions on the way
  function toEvening(state) {
    for (let g = 0; g < 80; g++) {
      const st = state.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(state);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(state, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      else if (r.stop && r.stop.kind === 'SHOW_NIGHT') SB.Night.auto(state, r.stop.showId, { settle: 'FAIR' });
      else if (r.stop && r.stop.kind === 'END_OF_WEEK') return r.stop;
    }
    return null;
  }
  // call the night and play on to the next evening
  function nextEvening(state) { SB.Week.endNight(state); return toEvening(state); }
  const localBands = state => SB.Bands.list(state, { local: true, active: true });
  // a band has to be vetted before it can be asked (spec 15): these tests are about hours, so the band is marked known first
  const askBand = (state, showId, b) => { if (SB.Vet && SB.Vet.markKnown) SB.Vet.markKnown(state, b && b.id || b); return SB.Mail.ask(state, 'BAND_PLAY', b, { showId: showId, pay: 'FREE', fee: 0, wantSlot: 'OPEN', inPerson: false }); };

  H.section(t, 'the clock: hours and costs', () => {
    t.eq(C.HOURS, { shift: { DAY: 0, NIGHT: 4 }, off: { DAY: 5, NIGHT: 5 }, noJob: { DAY: 4, NIGHT: 4 } }, 'a work day leaves 4 hours, a day off has 10, no day job has 8');
    t.eq(C.OVERTIME_MAX, 1, 'staying up is at most an hour');
    t.eq(C.MAIL.hours, 0.5, 'a message is half an hour'); t.eq(C.MAIL.freePerDay, 0, 'and none is free');
    t.eq(C.FLYER.HOURS, { ROUGH: 1, STANDARD: 2, SHARP: 4 }, 'a flyer is 1 / 2 / 4 hours');
    t.eq([C.JOBS.PRINT.hours, C.JOBS.FLYER_RUN.hours, C.JOBS.LISTINGS.hours, C.JOBS.ANNOUNCE.hours, C.JOBS.WEEK_PUSH.hours, C.JOBS.LOCAL_AD.hours, C.JOBS.ADVANCE.hours],
         [1, 1.5, 0.5, 1, 1, 1, 1], 'printing 1, a poster run 1.5, listings a half, a promo post 1, the advance 1');
    const state = H.newGame(SB, { seed: 'clock-1', tutorial: false });
    t.eq(state.clock.phase, 'PLAY', 'a new game is in play from day 0: nobody sits in PLAN');
    const n = tonight(state);
    t.eq([n.day, n.dayIdx, n.cap, n.used, n.left, n.off, n.show, n.tired], [0, 0, 4, 0, 4, false, false, 0], 'Monday night with a full-time job: 4 hours, none used');
    t.eq(n.stay, { max: 1, used: 0, left: 1 }, 'and an hour to stay up');
    const v = SB.Week.view(state);
    t.eq(v.days.map(d => d.cap.DAY + d.cap.NIGHT), [4, 4, 4, 4, 4, 10, 10], 'the week is five 4-hour nights and two 10-hour days off');
    t.ok(v.tonight && v.tonight.left === 4 && Array.isArray(v.crunch), 'Week.view carries tonight and the crunch');
    t.ok(SB.Game.strip(state).tonight.cap === 4, 'and so does the strip');
    t.eq(SB.Week.suggest(state), [], '"the usual" is retired: it suggests nothing');
    const jobless = H.newGame(SB, { seed: 'clock-nojob', tutorial: false });
    jobless.player.dayJob = 'NONE';
    const jw = SB.Week.blankWeek(jobless, jobless.week.n);
    t.eq(jw.cap.map(c => c.DAY + c.NIGHT), [8, 8, 8, 8, 8, 8, 8], 'with no day job every day has 8 hours');
  });

  /* ---- doing a job tonight ---- */
  H.section(t, 'doNow: refusals', () => {
    const state = H.newGame(SB, { seed: 'week-plan', tutorial: false });
    const d = draftShow(state); if (!d) { t.fail('no draft show'); return; }
    const jobs = SB.Jobs.forShow(state, d.showId);
    const flyer = jobs.filter(j => j.type === 'MAKE_FLYER')[0];
    if (flyer) {
      const r = SB.Week.doNow(state, flyer.id, {});
      t.ok(r.ok === false && r.code === 'NEEDS', 'MAKE_FLYER cannot be done before the room is confirmed (got ' + (r.ok === false ? r.code : 'ok') + ')');
      t.eq(SB.Week.canDoNow(state, flyer.id, {}).code, 'NEEDS', 'and canDoNow says the same without doing anything');
    } else t.fail('the show has no MAKE_FLYER job');
    const hold = jobs.filter(j => j.type === 'HOLD_ROOM')[0];
    if (hold) { const r = SB.Week.doNow(state, hold.id, {}); t.ok(r.ok === false && r.code === 'INVALID', 'a MESSAGE job is not done as hours (INVALID)'); }
    const promise = jobs.filter(j => C.JOBS[j.type].mode === 'PROMISE')[0];
    if (promise) { const r = SB.Week.doNow(state, promise.id, {}); t.ok(r.ok === false, 'a PROMISE job is not done as hours'); }
    const lock = jobs.filter(j => j.type === 'LOCK_BILL')[0];
    if (lock) { const r = SB.Week.doNow(state, lock.id, {}); t.ok(r.ok === false && (r.code === 'NEEDS' || r.code === 'WINDOW'), 'LOCK_BILL needs ASK_LOCALS first'); }
    t.eq(tonight(state).used, 0, 'a refused job spends nothing');
    // an unknown id is a broken contract (6.4): SB.fail, not a refusal
    t.throws(() => SB.Week.doNow(state, 'j999999', {}), 'unknown', 'an unknown job id is a contract break');
    jobs.forEach(j => t.ok(j.due === j.window.idealUntil || (j.due === null && j.window.idealUntil == null), j.type + ' carries its due day (' + j.due + ')'));
    t.ok(jobs.some(j => typeof j.due === 'number'), 'due days are day numbers');
  });

  H.section(t, 'doNow: resolves and charges', () => {
    const state = H.newGame(SB, { seed: 'week-now', tutorial: false });
    const d = draftShow(state); if (!d) { t.fail('no draft show'); return; }
    toEvening(state);
    const rules = SB.Jobs.forShow(state, d.showId).filter(j => j.type === 'HOUSE_RULES')[0];
    if (!rules) { t.fail('the show has no HOUSE_RULES job'); return; }
    const can = SB.Week.canDoNow(state, rules.id, {});
    t.ok(ok(can) && can.hours === 1 && can.overtime === 0, 'canDoNow: writing the house rules down is an hour, and it fits');
    const before = tonight(state).left;
    const r = SB.Week.doNow(state, rules.id, {});
    t.ok(ok(r) && r.done === true && r.hours === 1 && r.overtime === 0, 'doNow does the job on the spot (' + JSON.stringify({ ok: r.ok, code: r.code, done: r.done }) + ')');
    t.eq(SB.Jobs.get(state, rules.id).status, 'DONE', 'the job is DONE');
    t.eq(state.jobs[rules.id].doneDay, state.clock.day, 'today');
    t.eq(tonight(state).left, before - 1, 'and its hour came off tonight');
    t.eq(r.tonight.left, before - 1, 'the result carries the clock');
    t.eq(r.records.filter(x => x.t === 'JOB_DONE' && x.jobId === rules.id).length, 1, 'with its JOB_DONE record');
    t.eq(state.week.log.filter(x => x.t === 'JOB_DONE' && x.jobId === rules.id).length, 1, 'logged once');
    t.eq(SB.Week.view(state).days[0].used.DAY + SB.Week.view(state).days[0].used.NIGHT, 1, 'the day shows an hour used');
    const again = SB.Week.doNow(state, rules.id, {});
    t.ok(again.ok === false && again.code === 'ALREADY', 'a job done is not done twice');
    // a job's half no longer restricts the player: a DAY job is done at night
    const x = SB.Week.addJob(state, 'EXTRA_SHIFT', {});
    if (ok(x)) t.ok(SB.Jobs.canDo(state, x.jobId, state.clock.day, 'NIGHT').ok !== false, 'a DAY job is not refused at night any more (no WRONG_HALF)');
    // once the night is called, what is left waits for tomorrow
    SB.Week.endNight(state);
    if (ok(x)) { const late = SB.Week.doNow(state, x.jobId, {}); t.ok(late.ok === false, 'nothing is done tonight once the night is called (' + (late.code || 'ok') + ')'); }
  });

  H.section(t, 'doNow: no time past the stay-up hour', () => {
    const state = H.newGame(SB, { seed: 'week-ot', tutorial: false });
    toEvening(state);
    const a = SB.Week.addJob(state, 'EXTRA_SHIFT', {});
    if (!ok(a)) { t.fail('no EXTRA_SHIFT'); return; }
    const six = C.JOBS.EXTRA_SHIFT.hours;
    const r = SB.Week.doNow(state, a.jobId, {});
    t.ok(r.ok === false && r.code === 'NO_TIME', 'a ' + six + '-hour job does not fit a 4-hour night, even staying up (got ' + (r.ok === false ? r.code : 'ok') + ')');
    t.eq([r.need, r.left, r.stay], [six, 4, 1], 'the refusal says what it takes and what there is');
    t.ok(typeof r.why === 'string' && r.why.length > 0, 'in words: ' + r.why);
    t.eq(SB.Jobs.get(state, a.jobId).status, 'TODO', 'the job is still to do');
    t.eq(tonight(state).used, 0, 'and nothing was spent');
    t.eq(state.player.stress, C.STRESS.START, 'nor any stress');
    // Saturday is a day off: ten hours take it
    let g = 0; while (state.clock.cursor.dayIdx < 5 && g++ < 12) nextEvening(state);
    t.eq([tonight(state).dayIdx, tonight(state).off, tonight(state).cap], [5, true, 10], 'Saturday is a day off with 10 hours');
    const sat = SB.Week.doNow(state, a.jobId, {});
    t.ok(ok(sat) && sat.overtime === 0, 'a day off takes a six-hour job without trouble');
    t.eq(tonight(state).left, 10 - six, 'and four hours are left');
  });

  H.section(t, 'staying up', () => {
    const state = H.newGame(SB, { seed: 'week-late', tutorial: false });
    const d = draftShow(state); if (!d) { t.fail('no draft'); return; }
    toEvening(state);
    const bands = localBands(state);
    let i = 0;
    while (tonight(state).left > 0 && i < bands.length) askBand(state, d.showId, bands[i++]);
    t.eq([tonight(state).left, i], [0, 8], 'eight messages fill a 4-hour night');
    const stress0 = state.player.stress;
    const half = askBand(state, d.showId, bands[i++]);
    t.ok(ok(half), 'a ninth message is half an hour of staying up');
    t.near(state.player.stress - stress0, C.STRESS.UP.OVERTIME * 0.5, 1e-9, 'which costs half of STRESS.UP.OVERTIME');
    t.eq(state.player.tired, { day: 1, hours: 0.5 }, 'and comes off tomorrow');
    t.eq(tonight(state).stay, { max: 1, used: 0.5, left: 0.5 }, 'half of the stay-up hour is used');
    const rec = state.week.log.filter(x => x.t === 'OVERTIME');
    t.ok(rec.length === 1 && rec[0].hours === 0.5 && rec[0].tired === 0.5, 'a record says so');
    askBand(state, d.showId, bands[i++]);
    t.eq(tonight(state).stay.left, 0, 'the hour is gone after the tenth');
    const no = askBand(state, d.showId, bands[i++]);
    t.ok(no.ok === false && no.code === 'NO_TIME', 'the eleventh waits for tomorrow (got ' + (no.ok === false ? no.code : 'ok') + ')');
    t.near(state.player.stress - stress0, C.STRESS.UP.OVERTIME, 1e-9, 'a whole hour up is STRESS.UP.OVERTIME');
    t.eq(SB.Week.view(state).days[1].cap, { DAY: 0, NIGHT: 3 }, 'tomorrow\'s night is an hour shorter');
    // taking one back the same evening gives the time back, and what staying up cost
    const out = SB.Mail.outbox(state);
    t.ok(ok(SB.Mail.unqueue(state, out[out.length - 1].id)), 'the last one can be taken back');
    t.eq(state.player.tired, { day: 1, hours: 0.5 }, 'tomorrow gets its half hour back');
    t.near(state.player.stress - stress0, C.STRESS.UP.OVERTIME * 0.5, 1e-9, 'and the stress of it');
    askBand(state, d.showId, bands[i++]);
    nextEvening(state);
    const n = tonight(state);
    t.eq([n.dayIdx, n.cap, n.left, n.tired], [1, 3, 3, 1], 'Tuesday night: tired, 3 hours where there were 4');
  });

  /* ---- mail: half an hour a message, charged when it is written ---- */
  H.section(t, 'mail', () => {
    const state = H.newGame(SB, { seed: 'week-mail', tutorial: false });
    const bands = localBands(state);
    t.ok(bands.length >= 8, 'the town has local bands to ask (' + bands.length + ')');
    const d = draftShow(state); if (!d) { t.fail('no draft'); return; }
    toEvening(state);
    const first = askBand(state, d.showId, bands[0]);
    t.ok(ok(first), 'an ask queues');
    t.eq([tonight(state).used, tonight(state).left], [0.5, 3.5], 'and takes half an hour of tonight');
    t.eq(state.asks[first.askId].paid, { day: 0, hours: 0.5 }, 'the ask remembers what it cost');
    t.ok(ok(SB.Mail.withdraw(state, first.askId)), 'it can be taken back before it goes out');
    t.eq(tonight(state).left, 4, 'which gives the half hour back');
    const q2 = SB.Requests.list(state, { status: 'NEW' }).filter(id => id !== d.request.id)[0];
    if (q2) {
      t.ok(ok(SB.Mail.reply(state, q2, 'PASS', { tone: 'SHORT' })), 'a reply queues');
      t.eq(tonight(state).left, 3.5, 'a reply is half an hour too');
      const out = SB.Mail.outbox(state).filter(o => o.requestId === q2)[0];
      t.ok(out && ok(SB.Mail.unqueue(state, out.id)), 'and can be taken back');
      t.eq(tonight(state).left, 4, 'for its half hour');
    } else t.note('no second request to answer on this seed');
    const asked = [];
    bands.slice(0, 7).forEach(b => { const r = askBand(state, d.showId, b); if (ok(r)) asked.push(r.askId); });
    t.eq(asked.length, 7, 'seven asks queued');
    t.eq(tonight(state).left, 0.5, 'three and a half hours of writing');
    t.eq(SB.Week.view(state).days[0].queued, asked.length, 'the day header says how many go out tonight');
    const used0 = state.week.used[0].NIGHT;
    SB.Week.endNight(state);
    let guard = 0;
    while (guard++ < 60 && state.clock.cursor.dayIdx === 0) { const r = SB.Week.step(state); if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(state, r.stop.decision.id, r.stop.decision.options[0].id); }
    const sent = asked.filter(id => state.asks[id] && state.asks[id].status !== 'QUEUED');
    t.eq(sent.length, asked.length, 'every queued ask went out on Monday evening (' + sent.length + ' of ' + asked.length + ')');
    t.eq(state.week.used[0].NIGHT, used0, 'the evening send itself costs nothing more');
    asked.forEach(id => t.eq(state.asks[id].sentDay, 0, 'ask ' + id + ' was sent on day 0'));
    // written on another evening: taking it back gives nothing
    toEvening(state);
    const left = tonight(state).left;
    const late = state.asks[asked[0]];
    if (late && late.status === 'SENT') { SB.Mail.withdraw(state, late.id); t.eq(tonight(state).left, left, 'an ask that went out yesterday gives no time back'); }
  });

  /* ---- what is due when ---- */
  H.section(t, 'crunch', () => {
    const state = H.newGame(SB, { seed: 'week-crunch', tutorial: false });
    t.eq(SB.Week.crunch(state), [], 'nothing is due yet: no crunch');
    // a show three days out: no room yet, nothing to tell anybody, so no crunch
    const own = SB.Shows.create(state, { own: true, day: 3 });
    if (!ok(own)) { t.fail('no own show: ' + own.code); return; }
    t.eq(SB.Week.crunch(state), [], 'a draft (no room yet) is not in the crunch');
    // the room says yes: nearly everything about it is late, and Monday to Wednesday is three four-hour nights
    state.shows[own.showId].status = 'CONFIRMED';
    const c = SB.Week.crunch(state);
    t.ok(c.length >= 1, 'a booked show three days out with everything still to do is a crunch');
    if (!c.length) return;
    t.ok(c[0].day >= 0 && c[0].day < 3, 'the short day comes before the show (day ' + c[0].day + ')');
    t.ok(c[0].need > c[0].have && c[0].short === c[0].need - c[0].have, 'it needs more than the free hours (' + c[0].need + ' against ' + c[0].have + ')');
    t.ok(c[0].have < 13, 'late work is due by the last day it still helps, not all tonight: the hours of up to three nights (' + c[0].have + ')');
    const due = SB.Jobs.forShow(state, own.showId).filter(j => c[0].jobs.indexOf(j.id) >= 0);
    t.eq(due.reduce((n, j) => n + j.hours, 0), c[0].need, 'need is the hours of the jobs it names');
    t.ok(due.every(j => j.mode === 'HOURS' && !j.optional), 'which are the player\'s own and not optional');
    t.ok(c.every((x, i) => i === 0 || x.day > c[i - 1].day), 'short days come soonest first');
    t.eq(SB.Week.view(state).crunch, c, 'Week.view carries the same list');
    // a booked show a week out: the work fits the week's nights and the weekend
    const roomy = H.newGame(SB, { seed: 'week-crunch-2', tutorial: false });
    const wk = SB.Shows.create(roomy, { own: true, day: 8 });
    t.ok(ok(wk), 'a show a week out can be drafted');
    roomy.shows[wk.showId].status = 'CONFIRMED';
    t.eq(SB.Week.crunch(roomy), [], 'a booked show a week out fits: no crunch');
    // a show far out never shows up
    const later = SB.Shows.create(state, { own: true, day: 40 });
    t.ok(ok(later), 'a show far out can be drafted');
    state.shows[later.showId].status = 'CONFIRMED';
    t.ok(SB.Week.crunch(state).every(x => x.jobs.every(id => state.jobs[id].showId === own.showId)), 'a show five weeks out is not in the crunch');
  });

  /* ---- the evening stop, and the week after ---- */
  H.section(t, 'evenings and the next week', () => {
    const state = H.newGame(SB, { seed: 'clock-week', tutorial: false });
    const evenings = [];
    let end = null;
    for (let g = 0; g < 20 && !end; g++) {
      const st = toEvening(state);
      if (!st) break;
      if (st.kind === 'END_OF_WEEK') { end = st; break; }
      evenings.push(st.day);
      const held = SB.Week.step(state);
      t.ok(held.ok === false && held.code === 'STOP_PENDING' && state.clock.cursor.half === 'NIGHT', 'day ' + st.day + ': nothing of the night runs until it is called');
      t.ok(ok(SB.Week.endNight(state)) && SB.Week.endNight(state).ok === false, 'day ' + st.day + ': the night is called once');
    }
    t.eq(evenings, [0, 1, 2, 3, 4, 5, 6], 'EVENING is raised once a day');
    t.ok(!!end, 'and the week still ends at END_OF_WEEK');
    t.ok(SB.Week.endNight(state).ok === false, 'there is no night to call at the end of the week');
    const report = SB.Week.close(state);
    t.ok(report && report.week === 0, 'the weekly close is still there');
    let b = SB.Week.nextWeek(state);
    if (b && b.ok === false && b.code === 'BILLS_FIRST') { const bv = SB.Money.billsView(state); SB.Week.payBills(state, { pay: bv ? bv.lines.map(l => l.k) : [], late: [], ladder: [] }); b = SB.Week.nextWeek(state); }
    t.ok(ok(b), 'the next week starts');
    t.eq([state.clock.phase, state.clock.week, state.clock.stop], ['PLAY', 1, null], 'already playing: there is no PLAN stop');
    t.ok(ok(SB.Week.startPlay(state)), 'the old "play the week" is a harmless yes');
    const ev = toEvening(state);
    t.ok(ev && ev.kind === 'EVENING' && ev.day === 7, 'and Monday reaches its evening by itself');
    t.eq(tonight(state).cap, 4, 'with Monday\'s four hours');
  });

  /* ---- a burnt-out day ---- */
  H.section(t, 'burnt out: no evening', () => {
    const state = H.newGame(SB, { seed: 'clock-burnt', tutorial: false });
    toEvening(state); SB.Week.endNight(state);
    state.player.burnoutUntil = 5;                        // Tuesday to Friday: two weeks off, cut short for the test
    SB.Week.recap(state);
    const ev = toEvening(state);
    t.ok(ev && ev.kind === 'EVENING' && ev.day === 5, 'the burnt-out days go by with no evening to spend: the next one is Saturday (' + JSON.stringify(ev) + ')');
    t.eq(SB.Week.view(state).days.slice(1, 5).map(d => d.cap.DAY + d.cap.NIGHT), [0, 0, 0, 0], 'they had no hours');
  });

  /* ---- the couch, fried ---- */
  H.section(t, 'couch and fried', () => {
    const state = H.newGame(SB, { seed: 'clock-couch', tutorial: false });
    const caps = () => SB.Week.view(state).days.map(d => d.cap.DAY + d.cap.NIGHT);
    t.eq(caps(), [4, 4, 4, 4, 4, 10, 10], 'a full-time week: 40 hours');
    state.player.couch = true; SB.Week.recap(state);
    t.eq(caps().reduce((a, b) => a + b, 0), 40 + C.MONEY.COUCH.hours, 'on a couch the week is COUCH.hours shorter');
    t.ok(caps()[5] < 10 && caps()[6] < 10, 'the days off pay first (' + caps().join(', ') + ')');
    state.player.couch = false; state.player.stress = C.STRESS_ZONES[1] + 2; SB.Week.recap(state);
    t.eq(caps(), [4, 4, 4, 4, 4, 10 + C.FRIED.hoursOffDay, 10 + C.FRIED.hoursOffDay], 'fried: a day off is FRIED.hoursOffDay shorter');
    t.eq(tonight(state).stay.max, 1, 'fried can still stay up');
    state.player.stress = C.STRESS_ZONES[2] + 2;
    t.eq(tonight(state).stay.max, 0, 'burning out cannot');
  });

  /* ---- the guided first show, and a job handed to somebody ---- */
  // what the texts say, in the order of spec 15 section 12, done through the engine as the screens do it;
  // -> false when the stage is one to call the night on (or the walkthrough is over)
  function walker(state) {
    return function act() {
      const c = SB.Tutorial.current(state), cast = SB.Tutorial.cast(state);
      if (!c || c.wait) return false;
      const q = c.requestId && state.requests ? state.requests[c.requestId] : null;
      switch (c.step + ':' + c.stage) {
        case 'TIME:B1': case 'TIME:B2': case 'TIME:B3': case 'TIME:B4': case 'TIME:B5': SB.Tutorial.notify(state, 'TIME'); return true;
        case 'REQUEST:READ': if (q && q.messageId) SB.Mail.markRead(state, q.messageId); SB.Tutorial.notify(state, 'READ', { requestId: c.requestId }); return true;
        case 'VET:LISTEN': case 'VET:PAGE': case 'VET:AROUND': return ok(SB.Vet.run(state, c.bandId, c.stage, { requestId: c.requestId }));
        case 'ROOM:ASK': return ok(SB.Rooms.askDates(state, c.roomId || cast.roomId, { requestId: c.requestId, days: (q.dates || []).filter(d => d > state.clock.day) }));
        case 'TAKE:TAKE': return ok(SB.Rooms.take(state, c.roomId, c.showId, c.day));
        case 'TAKE:TELL': return ok(SB.Mail.tellBand(state, c.requestId, {}));
        case 'DRAFT:DRAFT': case 'DRAFT:ORDER': return ok(SB.Card.setDraft(state, c.showId, { order: [cast.kids, cast.touring, cast.closer] }));
        case 'ASKS:LOCAL': case 'ASKS:KIDS': {
          const fee = SB.Bands.fee(state, c.bandId, c.showId) || { pay: 'FREE', amount: 0 };
          return ok(SB.Mail.ask(state, 'BAND_PLAY', c.bandId, { showId: c.showId, pay: fee.pay || 'FREE', fee: fee.amount || 0, wantSlot: c.slot || 'MIDDLE' }));
        }
        case 'ASKS:SOUND': return ok(SB.Mail.ask(state, 'CREW', c.personId, { showId: c.showId, role: 'sound', pay: { kind: 'CASH', amount: (state.people[c.personId] && state.people[c.personId].rate) || 0 } }));
        case 'FLYER:NAME': return ok(SB.Game.setBookingName(state, 'Clock Test Booking'));
        case 'FLYER:MAKE': return ok(SB.Jobs.setFlyer(state, c.showId, { template: 'x' }));
        case 'FLYER:PRINT': return ok(SB.Week.doNow(state, c.jobId, { effort: 'ROUGH' }));
        case 'WORD:PICK': SB.Tutorial.notify(state, 'WORD_OUT'); return true;   // the sheet of ways, put away
        case 'WORD:FOR_YOU':SB.Tutorial.notify(state, 'FOR_YOU'); return true;
        default: return false;
      }
    };
  }
  // the guide's next job to get the word out tonight (WORD:FIRST / MORE, WAIT:JOBS)
  const wordJob = c => c && ((c.step === 'WORD' && (c.stage === 'FIRST' || c.stage === 'MORE')) || (c.step === 'WAIT' && c.stage === 'JOBS'));

  H.section(t, 'the guided first show', () => {
    const state = H.newGame(SB, { seed: 'clock-guided' });
    const cur = () => SB.Tutorial.current(state);
    const at = () => { const c = cur(); return c ? c.step + ':' + c.stage : null; };
    const act = walker(state);
    let nights = 0, waited = [];
    for (; nights < 14 && !wordJob(cur()); nights++) {
      if (!toEvening(state)) break;
      let n = 0; while (n++ < 20 && act() && !wordJob(cur())) { /* everything the texts ask for tonight */ }
      if (wordJob(cur())) break;
      if (cur()) { waited.push(at()); t.eq(cur().target, 'lamp', at() + ' sends the player to the clock: call it a night'); }
      SB.Week.endNight(state);
    }
    t.ok(wordJob(cur()), 'the walk reaches getting the word out night by night (' + nights + ' nights; at ' + at() + '; waited on ' + waited.join(', ') + ')');
    if (!wordJob(cur())) return;
    t.ok(waited.length > 0 && waited.every(k => /:(WAIT|OUT)$/.test(k)), 'between asks the stage is WAIT (or out of hours)');
    const sh = state.shows[cur().showId];
    t.ok(sh.promo && sh.promo.flyer, 'the flyer is made before the word goes out');
    t.ok(SB.Jobs.billDone(state, sh) && sh.crew && sh.crew.sound, 'everybody said yes before the flyer');
    const c = cur(), job = state.jobs[c.jobId];
    t.ok(job && C.JOBS[job.type].group === 'TELLING' && job.type !== 'MAKE_FLYER', 'WORD names a job that gets the word out (' + (job && job.type) + ')');
    t.eq(c.target, 'tonight', 'on the to-do list');
    t.ok(ok(SB.Week.canDoNow(state, c.jobId, {})), 'and it fits tonight');
    // hand it to somebody when the job takes a helper: half an hour of asking, and it is done when the night is called
    if (!C.JOBS[job.type].helper) { t.note(job.type + ' takes no helper'); return; }
    const left = tonight(state).left, people = Object.keys(state.people);
    let handed = null, asked = 0;
    for (let i = 0; i < people.length && !handed && tonight(state).left >= 0.5; i++) {
      const r = SB.Week.doNow(state, c.jobId, { by: people[i] });
      if (!ok(r)) continue;
      t.ok(r.hours === 0.5, 'asking ' + people[i] + ' is half an hour');
      asked++;
      if (r.handed) handed = people[i];
    }
    t.eq(tonight(state).left, left - 0.5 * asked, 'each ask took its half hour, yes or no');
    if (handed) {
      const v = SB.Jobs.get(state, c.jobId);
      t.eq([v.status, v.by], ['PLANNED', handed], 'the job is theirs');
      t.ok(!cur() || cur().jobId !== c.jobId, 'and the walk moves on past it');
      SB.Week.endNight(state);
      const r = SB.Week.step(state);
      t.ok(r.records.some(x => x.t === 'HELPER_REPORT' && x.jobId === c.jobId), 'the helper reports when the night is called');
      t.ok(['DONE', 'TODO'].indexOf(state.jobs[c.jobId].status) >= 0, 'done, or not done and back on the list (' + state.jobs[c.jobId].status + ')');
    } else t.note('nobody said yes to the job on this seed');
  });

  H.section(t, 'the guided first show: out of hours', () => {
    const state = H.newGame(SB, { seed: 'clock-guided' });
    const cur = () => SB.Tutorial.current(state);
    const act = walker(state);
    for (let nights = 0; nights < 14; nights++) {
      if (!toEvening(state)) break;
      let n = 0; while (n++ < 20 && act() && !wordJob(cur())) { /* tonight's asks */ }
      if (wordJob(cur())) break;
      SB.Week.endNight(state);
    }
    const c = cur();
    if (!wordJob(c)) { t.fail('the walk did not reach a job to get the word out (' + (c && c.step + ':' + c.stage) + ')'); return; }
    // use tonight up on other mail: the job no longer fits, and the walk says to call it a night
    const bands = localBands(state).filter(b => !(state.shows[c.showId].bill.slots || []).some(x => x.bandId === b));
    let i = 0;
    while (SB.Week.canDoNow(state, c.jobId, {}).ok !== false && i < bands.length) askBand(state, c.showId, bands[i++]);
    const no = SB.Week.canDoNow(state, c.jobId, {});
    t.ok(no.ok === false && no.code === 'NO_TIME', 'the job no longer fits tonight (' + (no.code || 'ok') + ')');
    const w = cur();
    t.ok(w && w.wait && w.target === 'lamp' && /^(WAIT|OUT|EVE|PLAY)$/.test(w.stage), 'the walk turns to waiting: call it a night (' + JSON.stringify(w && [w.step, w.stage, w.target]) + ')');
    nextEvening(state);
    const again = cur();
    t.ok(again && (again.jobId === c.jobId || wordJob(again) || again.step === 'WAIT'), 'and tomorrow night the word goes on (' + JSON.stringify(again && [again.step, again.stage, again.jobId]) + ')');
  });

  /* ---- a show night ---- */
  H.section(t, 'show night', () => {
    const state = H.newGame(SB, { seed: 'clock-guided' });
    const act = walker(state);
    let n = null, last = null;
    for (let nights = 0; nights < 16; nights++) {
      const st = toEvening(state);
      if (st && st.kind === 'END_OF_WEEK') {                 // Sunday night: the close-out, and Monday plays by itself
        SB.Week.close(state);
        const b = SB.Week.nextWeek(state);
        if (b && b.ok === false && b.code === 'BILLS_FIRST') { const bv = SB.Money.billsView(state); SB.Week.payBills(state, { pay: bv ? bv.lines.map(l => l.k) : [], late: [], ladder: [] }); SB.Week.nextWeek(state); }
        continue;
      }
      if (!st || st.kind !== 'EVENING') break;
      let k = 0; while (k++ < 20 && act()) { /* the asks */ }
      const c = SB.Tutorial.current(state);
      if (wordJob(c)) SB.Week.doNow(state, c.jobId, {});
      n = tonight(state);
      if (n.show) break;
      last = n;
      SB.Week.endNight(state);
    }
    if (!n || !n.show) { t.fail('the guided first show never reached its night'); return; }
    t.eq([n.day, n.off, n.cap], [7, false, 4], 'the first show is on Monday the 7th, after work');
    t.eq([n.reserved, n.left, n.used], [4, 0, 4], 'running the show takes the evening: all four hours, and no more than the day has');
    t.eq(n.stay, { max: 1, used: 0, left: 1 }, 'which is not staying up by itself');
    t.ok(last && last.reserved === 0, 'the night before had nothing reserved');
    t.eq(state.player.stress <= C.STRESS.START + 1e-9, true, 'and costs no overtime stress');
    SB.Week.endNight(state);
    const r = SB.Week.step(state);
    t.ok(r.stop && r.stop.kind === 'SHOW_NIGHT' && r.stop.showId === n.showId, 'calling the night opens the doors (' + JSON.stringify(r.stop) + ')');
  });

  /* ---- the guided show's crowd floor on a pay-what-you-can door (spec 14: the first show can't flop) ---- */
  H.section(t, 'the guided show: the crowd floor lifts a donation door too', () => {
    const state = H.newGame(SB, { seed: 'clock-guided' });
    const act = walker(state);
    let n = null;
    for (let nights = 0; nights < 16; nights++) {
      const st = toEvening(state);
      if (st && st.kind === 'END_OF_WEEK') {
        SB.Week.close(state);
        const b = SB.Week.nextWeek(state);
        if (b && b.ok === false && b.code === 'BILLS_FIRST') { const bv = SB.Money.billsView(state); SB.Week.payBills(state, { pay: bv ? bv.lines.map(l => l.k) : [], late: [], ladder: [] }); SB.Week.nextWeek(state); }
        continue;
      }
      if (!st || st.kind !== 'EVENING') break;
      let k = 0; while (k++ < 20 && act()) { /* the asks */ }
      n = tonight(state);
      if (n.show) break;
      SB.Week.endNight(state);
    }
    if (!n || !n.show) { t.fail('the guided first show never reached its night'); return; }
    const show = state.shows[n.showId], cap = state.rooms[show.roomId].cap;
    show.door.donation = true; show.door.suggested = 5; show.door.price = 0;
    const fl = SB.Tutorial.floor(state, show);
    t.ok(fl && fl.paid > 0 && fl.paid <= cap, 'a donation door has a floor: ' + JSON.stringify(fl));
    /* a floor of the whole room, more than the night would draw by itself: the floor is what counts */
    const real = SB.Tutorial.floor;
    SB.Tutorial.floor = () => ({ paid: cap });
    try { SB.Night.auto(state, show.id, { untilSettle: true }); } finally { SB.Tutorial.floor = real; }
    t.eq(show.night.floor, { paid: cap }, 'kept at the night\'s start');
    const v = SB.Night.settleView(state, show.id), out = show.night.outcome;
    t.eq(v.door.paid, cap, 'the floor\'s crowd paid');
    t.eq(v.door.gross, Math.round(cap * 5 * C.PRICE.HAT_RATE), 'and the hat money follows the crowd, as the model counts it');
    t.ok(out && out.heads === cap && out.heads === out.paid + out.comps, 'never more heads than the room holds (' + (out && out.heads) + ' of ' + cap + ')');
  });

  H.section(t, 'the night called: nothing more goes on the clock', () => {
    const state = H.newGame(SB, { seed: 'clock-called' });
    if (!toEvening(state)) { t.fail('no evening to call'); return; }
    t.ok(ok(SB.Week.fits(state, 0.5)), 'an open evening takes half an hour');
    SB.Week.endNight(state);
    const f = SB.Week.fits(state, 0.5), s = SB.Week.spend(state, 0.5);
    t.ok(f.ok === false && f.code === 'PHASE', 'once the night is called nothing fits (' + (f.code || 'ok') + ')');
    t.ok(s.ok === false && s.code === 'PHASE', 'and nothing is spent (' + (s.code || 'ok') + ')');
  });

  /* ---- the morning mail, the skip's words and the recap card (round 3, lane w2-clock) ---- */
  const load = require('../load.js');
  let ui = true;
  try { load.run('js/ui/components.js'); load.run('js/ui/nightclock.js'); } catch (e) { ui = false; t.fail('the clock\'s screen file loads in Node: ' + e.message); }
  const NC = ui ? SB.NightClock : null;
  const E = SB.Enums;

  /* a quiet game on its first evening with a show of the player's own and as many asks as are wanted */
  function morning(seed, n) {
    const state = H.newGame(SB, { seed: seed, tutorial: false });
    toEvening(state);
    const today = state.clock.day, ids = Object.keys(state.bands).slice(0, n || 3), room = Object.keys(state.rooms)[0];
    const show = { id: 'mm1', status: 'CONFIRMED', by: 'player', day: today + 3, roomId: room, zoneId: state.rooms[room].zoneId,
                   bill: { slots: [], locked: false }, jobs: [] };
    state.shows.mm1 = show;
    return { state, today, show, ids };
  }
  function putAsk(state, id, bandId, showId, status, day, text, why) {
    state.asks[id] = { id, kind: 'BAND_PLAY', toId: bandId, showId, status, payload: {}, answer: { status, day, text: text || '', why: why || null } };
    return state.asks[id];
  }
  // the state the clock took when the night was called: the shows were already confirmed, so only the answers are news
  const sn = (m, day, reads) => ({ day: day == null ? m.today : day, shows: { mm1: 'CONFIRMED', mm2: 'CONFIRMED' }, reads: reads || {} });
  const nameOfBand = (state, id) => (state.people[id] && state.people[id].first) || state.bands[id].name;

  H.section(t, 'the morning mail: strings', () => {
    if (!ui) return;
    const U = SB.Content.ui.nightclock;
    ['tally', 'neverWrote', 'guessNow', 'skipTo', 'skipShow', 'skipWeekEnd', 'recapNothing', 'recapShow', 'recapNoShow'].forEach(k => t.ok(typeof U[k] === 'string' && U[k].length > 0, 'ui.nightclock.' + k + ' is there'));
  });

  H.section(t, 'the morning mail: three overnight yeses are three sheets, and one press puts them all down', () => {
    if (!ui) return;
    const m = morning('mail-yes', 3);
    m.ids.forEach((b, i) => putAsk(m.state, 'ma' + i, b, 'mm1', 'YES', m.today + 1, 'Sure, we can do that night.'));
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.length, 3, 'three answers are three sheets');
    t.eq(sheets.map(x => x.stamp), ['YES', 'YES', 'YES'], 'each stamped YES');
    t.eq(sheets.map(x => x.tally), ['1 of 3 in', '2 of 3 in', '3 of 3 in'], 'and the tally counts up as they land');
    t.ok(sheets.every(x => x.t.indexOf('Sure, we can do that night.') >= 0 && x.t.indexOf(':') > 0), 'each in the sender\'s own words with the sender\'s name');
    // the landing: the first at once, the rest one at a time; a press puts the rest down at once
    const log = [], timers = [];
    const L = NC.landing(3, (i, quick) => log.push([i, !!quick]), { gap: 700, later: (fn, ms) => { timers.push([fn, ms]); return timers.length; }, cancel: h => { timers[h - 1] = null; } });
    t.eq(log, [[0, false]], 'one sheet lands at once');
    t.eq(L.left(), 2, 'two are still to come');
    t.eq(timers.length, 1, 'with the next one on its way');
    L.press();
    t.eq(log.map(x => x[0]), [0, 1, 2], 'one press and all three sheets are down');
    t.eq(log.slice(1).map(x => x[1]), [true, true], 'with no move or sound on the two that were put down');
    t.eq(L.left(), 0, 'nothing is left to land');
    t.eq(timers.filter(x => x).length, 0, 'and the timer was cancelled');
    // by the clock they land one every gap
    const log2 = [], t2 = [];
    NC.landing(3, i => log2.push(i), { gap: 700, later: (fn, ms) => { t2.push([fn, ms]); return t2.length; } });
    t2[0][0]();
    t.eq([log2.length, t2[0][1]], [2, 700], 'left alone, the second lands a gap later');
  });

  H.section(t, 'the morning mail: a no, a silence and a change of deal', () => {
    if (!ui) return;
    const m = morning('mail-mix', 3), who = i => nameOfBand(m.state, m.ids[i]);
    putAsk(m.state, 'mb0', m.ids[0], 'mm1', 'YES', m.today + 1, 'Yes, we are free.');
    putAsk(m.state, 'mb1', m.ids[1], 'mm1', 'NO', m.today + 1, 'We have a gig that night, sorry.');
    putAsk(m.state, 'mb2', m.ids[2], 'mm1', 'NO', m.today + 1, '', 'NO_ANSWER');
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.length, 3, 'a sheet for each');
    t.eq([sheets[0].stamp, sheets[0].tally], ['YES', '1 of 3 in'], 'the yes is stamped and counted');
    t.eq([sheets[1].stamp, sheets[1].tally, sheets[1].hot], ['NO', '1 of 3 in', true], 'a spoken no is stamped NO and not counted');
    t.eq(sheets[2].t, who(2) + ' never wrote back.', 'a silence that ran out says so');
    t.eq([sheets[2].k, sheets[2].stamp, sheets[2].tally], ['never', null, '1 of 3 in'], 'with no stamp, but the tally still says where the bill stands');
    // answers from before the night was called are not on the morning's sheets
    const old = NC.sheets(m.state, sn(m, m.today + 1));
    t.eq(old.length, 0, 'what came in an earlier day is not mail again');
    // a counter has no stamp
    putAsk(m.state, 'mb3', m.ids[0], 'mm1', 'COUNTER', m.today + 1, 'Could we get more?');
    t.eq(NC.sheets(m.state, sn(m)).filter(x => x.t.indexOf('Could we get more?') >= 0).map(x => x.stamp), [null], 'a change of deal is not stamped yes or no');
  });

  H.section(t, 'the morning mail: the tally counts per show', () => {
    if (!ui) return;
    const m = morning('mail-two', 3), room = m.show.roomId;
    m.state.shows.mm2 = { id: 'mm2', status: 'CONFIRMED', by: 'player', day: m.today + 5, roomId: room, zoneId: m.show.zoneId, bill: { slots: [], locked: false }, jobs: [] };
    putAsk(m.state, 'mc0', m.ids[0], 'mm1', 'YES', m.today + 1, 'Yes.');
    putAsk(m.state, 'mc1', m.ids[1], 'mm1', 'SENT', null, '');     // out, still unanswered
    delete m.state.asks.mc1.answer;
    putAsk(m.state, 'mc2', m.ids[2], 'mm2', 'YES', m.today + 1, 'Yes, that works.');
    putAsk(m.state, 'mc3', m.ids[0], 'mm2', 'YES', m.today, 'Yes, we can.');     // said yes the day the night was called
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.map(x => x.tally), ['1 of 2 in', '2 of 2 in'], 'one show has two asks, one answered; the other has two asks, both in (one the day before)');
  });

  H.section(t, 'the morning mail: the last sheet is the show\'s change', () => {
    if (!ui) return;
    const m = morning('mail-change', 1), g = SB.Forecast.guess, b = SB.Forecast.breakEven;
    const was = { lo: 20, hi: 30, even: 31, hat: false, day: m.show.day };
    try {
      SB.Forecast.guess = () => ({ lo: 25, hi: 38 });
      SB.Forecast.breakEven = () => ({ even: 27, hat: false });
      let sheets = NC.sheets(m.state, sn(m, m.today, { mm1: was }));
      t.eq(sheets.map(x => x.k), ['change'], 'a guess that moved is a sheet');
      t.eq(sheets[0].t, 'Crowd guess 20 to 30, now 25 to 38. Break-even 31 paid, now 27.', 'in the words of the card');
      sheets = NC.sheets(m.state, sn(m, m.today, { mm1: { lo: 25, hi: 38, even: 27, hat: false, day: m.show.day } }));
      t.eq(sheets.length, 0, 'nothing moved: no sheet');
      SB.Forecast.breakEven = () => ({ even: null, hat: true });
      sheets = NC.sheets(m.state, sn(m, m.today, { mm1: was }));
      t.eq(sheets.length, 0, 'a door by donation has no break-even: no sheet');
      SB.Forecast.breakEven = () => ({ even: 27, hat: false });
      m.state.shows.mm1.door = { donation: true, suggested: 5 };
      t.eq(NC.sheets(m.state, sn(m, m.today, { mm1: was })).length, 0, 'nor on a show whose door is by donation');
    } finally { SB.Forecast.guess = g; SB.Forecast.breakEven = b; }
  });

  H.section(t, 'the morning mail: the tally is on every sheet about a show, the touring band and the sound person included', () => {
    if (!ui) return;
    const m = morning('mail-all', 3), person = Object.keys(m.state.people)[0];
    // the touring band's terms, a local, the sound person: three answers, one show
    m.state.asks.mt0 = { id: 'mt0', kind: 'TERMS', toId: m.ids[0], showId: 'mm1', requestId: 'rq', status: 'YES', payload: {}, answer: { status: 'YES', day: m.today + 1, text: 'We are in.' } };
    putAsk(m.state, 'mt1', m.ids[1], 'mm1', 'YES', m.today + 1, 'Yes, we can play.');
    putAsk(m.state, 'mt2', m.ids[2], 'mm1', 'NO', m.today + 1, 'We cannot that night.');
    m.state.asks.mt3 = { id: 'mt3', kind: 'CREW', toId: person, showId: 'mm1', status: 'YES', payload: {}, answer: { status: 'YES', day: m.today + 1, text: 'I will run it.' } };
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.length, 4, 'a sheet for each answer');
    t.eq(sheets.map(x => x.tally), ['1 of 3 in', '2 of 3 in', '2 of 3 in', '2 of 3 in'], 'every one has the running tally: the touring band\'s yes counts, the no and the sound person do not add to it');
    t.eq(sheets.map(x => x.stamp), ['YES', 'YES', 'NO', 'YES'], 'and each a YES or a NO stamp');
  });

  H.section(t, 'the morning mail: a booker\'s word about a band is news, not a yes', () => {
    if (!ui) return;
    const m = morning('mail-vet', 1), person = Object.keys(m.state.people)[0];
    m.state.asks.mv0 = { id: 'mv0', kind: 'CONTACT_VET', toId: person, showId: null, status: 'YES', payload: {}, answer: { status: 'YES', day: m.today + 1, text: 'They were easy. They swept up after.' } };
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.length, 1, 'the answer is a sheet');
    t.eq([sheets[0].stamp, sheets[0].tally, sheets[0].hot], [null, null, false], 'with no YES stamp, no tally, and not shown as bad news');
    t.ok(/swept up/.test(sheets[0].t), 'in their words');
  });

  H.section(t, 'the morning mail: a booker\'s word names the band it is about (round 3 verify c)', () => {
    if (!ui) return;
    const m = morning('mail-vet-band', 1), person = Object.keys(m.state.people)[0], band = m.state.bands[m.ids[0]];
    m.state.requests = m.state.requests || {};
    m.state.requests.rqv = { id: 'rqv', bandId: m.ids[0], status: 'OPEN' };
    m.state.asks.mv1 = { id: 'mv1', kind: 'CONTACT_VET', toId: person, showId: null, requestId: 'rqv', status: 'YES', payload: { requestId: 'rqv' }, answer: { status: 'YES', day: m.today + 1, text: 'They cancelled the day of the show. I would not.' } };
    let sheets = NC.sheets(m.state, sn(m));
    t.ok(sheets[0].t.indexOf(band.name) >= 0, 'the sheet says which band the answer is about');
    t.ok(/cancelled the day/.test(sheets[0].t), 'and still has their words');
    m.state.asks.mv1.answer.text = '';
    sheets = NC.sheets(m.state, sn(m));
    t.ok(sheets[0].t.indexOf(band.name) >= 0, 'a booker who wrote nothing still gets the band named');
  });

  H.section(t, 'the morning mail: every morning since the night was called, the earliest first', () => {
    if (!ui) return;
    const m = morning('mail-days', 3), dow = x => SB.time.fmt(x, 'dow');
    // answers arrived on two mornings (a show night sat between the evenings); the later one was asked first
    putAsk(m.state, 'md0', m.ids[0], 'mm1', 'YES', m.today + 2, 'Yes, the second morning.');
    putAsk(m.state, 'md1', m.ids[1], 'mm1', 'YES', m.today + 1, 'Yes, the first morning.');
    const sheets = NC.sheets(m.state, sn(m));
    t.eq(sheets.length, 2, 'both mornings\' answers are there');
    t.ok(/first morning/.test(sheets[0].t) && /second morning/.test(sheets[1].t), 'the earlier morning lands first');
    t.ok(sheets[0].t.indexOf(dow(m.today + 1) + ': ') === 0 && sheets[1].t.indexOf(dow(m.today + 2) + ': ') === 0, 'each says its weekday when they come from more than one');
    t.eq(sheets.map(x => x.tally), ['1 of 2 in', '2 of 2 in'], 'and the tally counts up in that order');
  });

  H.section(t, 'the morning mail: the snapshot waits for a clear evening', () => {
    if (!ui) return;
    const m = morning('mail-state', 1), s = m.state, day = m.today;
    const snap = { seed: s.seed, game: s, day: day - 1 };
    t.eq(NC.slipState(s, null, { night: true }), 'none', 'no snapshot, nothing waiting');
    t.eq(NC.slipState(s, snap, { night: true }), 'ready', 'a later evening, open and clear: the sheets go up');
    t.eq(NC.slipState(s, snap, { night: true, cutscene: true }), 'wait', 'with the lights-out still playing over it: it waits, it is not lost');
    t.eq(NC.slipState(s, snap, { night: false }), 'early', 'on a screen with no evening: it waits');
    t.eq(NC.slipState(s, { seed: s.seed, game: s, day: day }, { night: true }), 'early', 'the same evening it was taken on: not yet');
    // a week closing between the two evenings is not a reason to lose the morning (the page of the close is not an evening)
    t.eq(NC.slipState(s, { seed: s.seed, game: s, day: day - 1 }, { night: false }), 'early', 'the close page between the two evenings leaves it as it is');
    t.eq(NC.slipState(s, { seed: 'another', game: s, day: day - 1 }, { night: true }), 'stale', 'another game\'s snapshot is dropped');
    t.eq(NC.slipState(s, { seed: s.seed, game: {}, day: day - 1 }, { night: true }), 'stale', 'so is one from a game that was loaded over');
    t.eq(NC.slipState(s, { seed: s.seed, game: s, day: day - 30 }, { night: true }), 'stale', 'and one that is weeks old');
  });

  H.section(t, 'the skip: its label names where it stops, and the recap says each night', () => {
    if (!ui) return;
    const m = morning('mail-skip', 1), d = m.today;
    const dow = x => SB.time.fmt(x, 'dow');
    let w = NC.skipWords({ day: d + 3, stopDay: d + 3, why: 'SHOW', showDay: d + 3, nights: 3 });
    t.eq(w.label, 'Skip to ' + dow(d + 3), 'SKIP TO the stop day');
    t.eq(w.sub, 'Your show is ' + dow(d + 3) + ' ' + SB.time.fmt(d + 3, 'the'), 'and the second line names the show');
    w = NC.skipWords({ day: d + 4, stopDay: d + 2, why: 'JOB', showDay: null, nights: 2 });
    t.eq([w.label, w.sub], ['Skip to ' + dow(d + 2), null], 'a job that opens first is where it says; no show, no second line');
    w = NC.skipWords({ day: d + 9, stopDay: d + 6, why: 'WEEK_END', showDay: d + 9, nights: 7 });
    t.eq(w.label, 'Skip to the end of the week', 'a skip that runs to the week\'s close says so');
    t.ok(w.sub && w.say.indexOf(w.sub) >= 0, 'the show line is on the spoken label too');

    // the recap: a line for each night, then the show
    m.state.week.log.push({ t: E.REC.ASK_ANSWERED, day: d + 1, kind: 'BAND_PLAY', status: 'YES', toName: 'The Rinds' });
    m.state.week.log.push({ t: E.REC.ASK_ANSWERED, day: d + 3, kind: 'BAND_PLAY', status: 'NO', toName: 'Soft Hands', silent: true });
    let rows = NC.recap(m.state, d, d + 3);
    t.eq(rows.map(r => r.k), ['night', 'night', 'night', 'show'], 'a row for each night, then the show');
    t.eq(rows[0].t, dow(d + 1) + ': The Rinds said yes.', 'a night with news says what came');
    t.eq(rows[1].t, dow(d + 2) + ': a quiet night.', 'a night with none says it was quiet, never "nothing"');
    t.eq(rows[2].t, dow(d + 3) + ': Soft Hands never wrote back.', 'a silence is a line');
    t.eq(rows[3].t, 'Your show is tonight.', 'the show on the day the skip ends is tonight');
    rows = NC.recap(m.state, d, d + 2);
    t.eq(rows[rows.length - 1].t, 'Your show is ' + dow(d + 3) + ', in 1 day.', 'a day out says "in 1 day"');
    rows = NC.recap(m.state, d, d + 1);
    t.eq(rows[rows.length - 1].t, 'Your show is ' + dow(d + 3) + ', in 2 days.', 'two days out says "in 2 days"');
    // the button named a day it did not reach: the card says where it stopped
    rows = NC.recap(m.state, d, d + 1, { stopDay: d + 3, why: 'SHOW' });
    t.eq(rows.map(r => r.k), ['night', 'stop', 'show'], 'a stop short of the named day has a line of its own');
    t.eq(rows[1].t, 'It stopped on ' + dow(d + 1) + ', before ' + dow(d + 3) + ', because something came up.', 'which says both days');
    rows = NC.recap(m.state, d, d + 3, { stopDay: d + 3, why: 'SHOW' });
    t.eq(rows.map(r => r.k), ['night', 'night', 'night', 'show'], 'reaching it says nothing more');
    delete m.state.shows.mm1;
    rows = NC.recap(m.state, d, d + 1);
    t.eq(rows[rows.length - 1].t, 'No show on the books.', 'with no show it says so');
  });

  H.section(t, 'the skip: the nights it plays end where the label says', () => {
    if (!ui) return;
    const state = H.newGame(SB, { seed: 'mail-skip-real', tutorial: false });
    toEvening(state);
    Object.keys(state.requests || {}).forEach(k => { state.requests[k].status = 'PASSED'; });
    const today = state.clock.day, bands = Object.keys(state.bands).slice(0, 2), room = Object.keys(state.rooms)[0];
    state.shows.sk1 = { id: 'sk1', status: 'CONFIRMED', by: 'player', day: today + 3, roomId: room, zoneId: state.rooms[room].zoneId,
                        bill: { slots: bands.map(b => ({ bandId: b, role: 'LOCAL' })), locked: false }, jobs: [] };
    SB.Jobs.ensure(state, 'sk1');
    Object.keys(state.jobs).forEach(k => { if (state.jobs[k].showId === 'sk1') state.jobs[k].status = 'DONE'; });     // everything for the show is done: a quiet evening
    const plan = SB.Week.skipPlan(state), w = plan && NC.skipWords(plan);
    if (!plan) { t.fail('a quiet evening with a show three days out has a skip plan'); return; }
    t.eq(w.label, 'Skip to ' + SB.time.fmt(today + 3, 'dow'), 'the label names the show\'s day');
    const stopped = NC.playSkip(state, plan);
    t.eq(stopped, plan.stopDay, 'and that is the day the nights end on');
    t.eq(state.clock.stop && state.clock.stop.kind, 'EVENING', 'on an evening of its own');
    t.eq(NC.recap(state, today, state.clock.day, plan).map(r => r.k), ['night', 'night', 'night', 'show'], 'with no "stopped early" line on the card');
    // something that needs the player on the last evening is news: the skip halts there and the card says so
    const s2 = H.newGame(SB, { seed: 'mail-skip-news', tutorial: false });
    toEvening(s2);
    Object.keys(s2.requests || {}).forEach(k => { s2.requests[k].status = 'PASSED'; });
    const t2 = s2.clock.day, b2 = Object.keys(s2.bands).slice(0, 2), r2 = Object.keys(s2.rooms)[0];
    s2.shows.sk2 = { id: 'sk2', status: 'CONFIRMED', by: 'player', day: t2 + 4, roomId: r2, zoneId: s2.rooms[r2].zoneId, bill: { slots: b2.map(b => ({ bandId: b, role: 'LOCAL' })), locked: false }, jobs: [] };
    SB.Jobs.ensure(s2, 'sk2');
    Object.keys(s2.jobs).forEach(k => { if (s2.jobs[k].showId === 'sk2') s2.jobs[k].status = 'DONE'; });
    const p2 = SB.Week.skipPlan(s2);
    const real = SB.Mail.needsYou;
    try {
      SB.Mail.needsYou = st => (s2.clock.day >= t2 + 3 ? [{ id: 'x' }] : real.call(SB.Mail, st));
      const at = NC.playSkip(s2, p2);
      t.eq(at, t2 + 3, 'a message that needs an answer on the evening before the named day stops the skip there');
      t.eq(NC.recap(s2, t2, at, p2).map(r => r.k), ['night', 'night', 'night', 'stop', 'show'], 'and the card says it stopped before the day the button named');
    } finally { SB.Mail.needsYou = real; }
  });

  H.section(t, 'a quiet night: the stale nudge only when an ask is out', () => {
    if (!ui) return;
    const pool = SB.Content.ui.nightclock.quietLines.mentor, tagged = pool.filter(x => typeof x === 'object');
    t.eq(tagged.length, 1, 'one mentor line is tagged as needing an ask out');
    t.eq(tagged[0].needs, 'ASK_OUT', 'with the tag ASK_OUT');
    const m = morning('mail-quiet', 1);
    Object.keys(m.state.asks).forEach(k => { m.state.asks[k].answer = m.state.asks[k].answer || { status: 'NO', day: m.today }; });
    t.eq(NC.asksOut(m.state), false, 'nothing is out');
    const free = NC.quietPool(pool, m.state);
    t.eq(free.length, pool.length - 1, 'with nothing out the tagged line is left out of the pool');
    t.ok(free.every(x => typeof x === 'string'), 'and the pool is plain text');
    m.state.asks.mq1 = { id: 'mq1', kind: 'BAND_PLAY', toId: m.ids[0], showId: 'mm1', status: 'SENT', payload: {} };
    t.eq(NC.asksOut(m.state), true, 'an ask with no answer is out');
    t.eq(NC.quietPool(pool, m.state).length, pool.length, 'and then the whole pool is there');
    // a taken-back ask is not out
    m.state.asks.mq1.status = 'WITHDRAWN';
    t.eq(NC.asksOut(m.state), false, 'an ask taken back is not out');
    // whatever the day, a quiet night with nothing out never picks it
    let hit = 0;
    for (let d = 0; d < 120; d++) { m.state.clock.day = d; const line = NC.quietLine(m.state); if (/written back yet/.test(line)) hit++; }
    t.eq(hit, 0, 'across 120 quiet nights with nothing out, the nudge never comes up');
  });

  H.section(t, 'the day-of post: the clock offers it on show day, once', () => {
    if (!ui || !NC || !NC.dayPost) return;
    const m = morning('day-post', 1);
    t.eq(NC.dayPost(m.state), null, 'no show tonight: no button');
    const real = SB.Jobs.dayOf, hours = SB.Week.canDoNow;
    const sid = Object.keys(m.state.shows)[0];
    if (!sid) return;
    const sh = m.state.shows[sid]; sh.status = 'CONFIRMED'; sh.day = m.state.clock.day;
    try {
      SB.Jobs.dayOf = () => ({ jobId: 'j-x', done: false, can: true, hours: 0 });
      SB.Week.canDoNow = () => ({ ok: true, hours: 0.5 });
      const p = NC.dayPost(m.state);
      t.ok(p && p.jobId === 'j-x' && p.showId === sid && p.hours === 0.5, 'when it is not done and can be done, the clock offers it with its time');
      SB.Jobs.dayOf = () => ({ jobId: 'j-x', done: true, can: true, hours: 0 });
      t.eq(NC.dayPost(m.state), null, 'done: the button goes');
      SB.Jobs.dayOf = () => ({ jobId: 'j-x', done: false, can: false, hours: 0 });
      t.eq(NC.dayPost(m.state), null, 'cannot be done yet: no button');
    } finally { SB.Jobs.dayOf = real; SB.Week.canDoNow = hours; }
  });

  /* round 4 (Q8, G2): with a skip on offer, CALL IT A NIGHT and the skip are side by side in one row, the call first */
  H.section(t, 'the clock: the skip sits beside the call', () => {
    if (!ui || !NC || !NC.group) return;
    const node = (tag, attrs, kids) => ({ tag, attrs: attrs || {}, kids: [].concat(kids === undefined || kids === null ? [] : kids).filter(Boolean) });
    const all = (n, out) => { out = out || []; out.push(n); (n.kids || []).forEach(k => k && typeof k === 'object' && all(k, out)); return out; };
    const fkOf = n => n.attrs && n.attrs.data && n.attrs.data.fk;
    const realH = SB.UI.h, realGame = SB.UI.game, realLamp = SB.UI.lamp;
    try {
      SB.UI.h = node;
      const state = H.newGame(SB, { seed: 'clock-pair', tutorial: false });
      toEvening(state);
      Object.keys(state.requests || {}).forEach(k => { state.requests[k].status = 'PASSED'; });
      const today = state.clock.day, bands = Object.keys(state.bands).slice(0, 2), room = Object.keys(state.rooms)[0];
      state.shows.sk1 = { id: 'sk1', status: 'CONFIRMED', by: 'player', day: today + 3, roomId: room, zoneId: state.rooms[room].zoneId,
                          bill: { slots: bands.map(b => ({ bandId: b, role: 'LOCAL' })), locked: false }, jobs: [] };
      SB.Jobs.ensure(state, 'sk1');
      Object.keys(state.jobs).forEach(k => { if (state.jobs[k].showId === 'sk1') state.jobs[k].status = 'DONE'; });
      SB.UI.game = () => state;
      SB.UI.lamp = { label: () => ({ key: 'night', text: 'call it a night' }) };
      const plan = SB.Week.skipPlan(state);
      if (!plan) { t.fail('a quiet evening with a show three days out has a skip plan'); return; }
      const g = NC.group(SB.Week.tonight(state)), nodes = all(g);
      const rows = nodes.filter(n => n.attrs && n.attrs.class === 'ck-pair');
      t.eq(rows.length, 1, 'one row holds the pair');
      t.eq((rows[0].kids || []).map(fkOf), ['callnight', 'skip'], 'the call first, the skip beside it, both with their keys');
      t.eq(nodes.filter(n => fkOf(n) === 'callnight').length, 1, 'and there is only one CALL IT A NIGHT');
      // no skip on offer: the call stands alone
      const real = SB.Week.skipPlan;
      try { SB.Week.skipPlan = () => null; const solo = NC.group(SB.Week.tonight(state)); t.eq([fkOf(solo), all(solo).filter(n => n.attrs && n.attrs.class === 'ck-pair').length], ['callnight', 0], 'with no skip the call is alone'); }
      finally { SB.Week.skipPlan = real; }
    } finally { SB.UI.h = realH; SB.UI.game = realGame; SB.UI.lamp = realLamp; }
  });
};
