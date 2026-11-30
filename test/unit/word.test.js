'use strict';
// word.test — getting the word out (design/spec/15-show-flow.md section 7, the flyer line of section 6), lane C:
//   * the lead curve is retuned to shows booked 6 to 30 days out: a flyer ten days out is near par, six days out loses
//     roughly a fifth, and the windows follow (the flyer is due ten days out, never late before it was possible);
//   * MAKE_FLYER waits for the bill to be done (SB.Jobs.billDone), and is on time two days after it was done;
//   * the ways to get the word out (C.WORD_OUT): suggested by the show's label, then the player's picks; the post
//     carries the listings, the invites and the week-of reminder; the to-do keeps them back until the flyer is made;
//   * ZINE / RADIO / ADDRESS_RUN write show.promo.direct[type] from SB.Outreach.expected; a show booked inside the
//     zine's deadline never has it (MOOT, not SKIPPED);
//   * SB.Outreach: the address list grows from the sign-up sheet, ADDRESS_RUN's hours scale with it, it thins slowly;
//   * SB.Jobs.todo groups each show's jobs for tonight; the evening offers the feed when there is something new;
//   * the daily step calls Card.daily, Feed.daily and Outreach.daily, in that order, when they exist.
const H = require('../helpers.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Shows', 'Jobs', 'Mail', 'Money', 'Stress', 'Rooms', 'Bands', 'People', 'Evening'];
  if (!H.needs(t, NEED, 'getting the word out')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config;
  const ok = r => r && r.ok !== false;
  const lead = (d, tau) => (d > 0 && tau > 0) ? 1 - Math.exp(-Math.pow(d / tau, C.LEAD_EXP)) : 0;

  /* a confirmed own show `out` days from today at a hall, with `n` local bands; `yes` of them said yes */
  function makeShow(state, out, n, yes, label) {
    const day = state.clock.day + out;
    const r = SB.Shows.create(state, { own: true, day: day });
    if (!ok(r)) return null;
    const show = state.shows[r.showId];
    const rooms = Object.keys(state.rooms).map(k => state.rooms[k]);
    const room = rooms.filter(x => x.kind === 'HALL' || x.kind === 'BAR')[0] || rooms[0];
    show.roomId = room.id; show.status = 'CONFIRMED'; show.confirmedDay = state.clock.day;
    if (label) show.label = label;
    const bands = SB.Bands.list(state, { local: true, active: true }).slice(0, n);
    show.bill.slots = bands.map((b, i) => ({ bandId: typeof b === 'string' ? b : b.id, role: 'LOCAL', minutes: 30, pay: 'FREE', fee: 0, askId: null, confirmed: i < yes }));
    SB.Jobs.ensure(state, show.id);
    // the room's own jobs: confirmed already
    SB.Jobs.forShow(state, show.id).filter(j => j.type === 'HOLD_ROOM' || j.type === 'CONFIRM_ROOM').forEach(j => {
      const jj = state.jobs[j.id]; jj.status = 'DONE'; jj.doneDay = state.clock.day; jj.timing = 'ON_TIME';
    });
    SB.Jobs.ensure(state, show.id);
    return show;
  }
  const jobOf = (state, show, type) => SB.Jobs.forShow(state, show.id).filter(j => j.type === type)[0] || null;
  const game = seed => H.newGame(SB, { seed: seed, tutorial: false });

  H.section(t, 'the lead curve fits the lead bands', () => {
    // mid generation, a hall: ten days out is most of it, six days a good deal less, three weeks is all of it
    const tau = C.TAU[1] * C.ROOM_TAU.HALL;
    t.ok(lead(10, tau) > 0.85, 'a flyer ten days out reaches most of the middle crowd (' + lead(10, tau).toFixed(2) + ')');
    t.ok(lead(6, tau) / lead(10, tau) > 0.75 && lead(6, tau) / lead(10, tau) < 0.9, 'six days out loses some of them');
    t.ok(lead(20, tau) / lead(10, tau) < 1.15, 'well ahead gives a little');
    t.ok(lead(10, C.TAU[2] * C.ROOM_TAU.BIG) < lead(10, C.TAU[2] * C.ROOM_TAU.HALL), 'a big room needs more notice than a hall');
    t.eq(C.SHORT_NOTICE_DAYS, C.LEAD.BANDS.SHORT[1] + 1, 'short notice is under ten days');
    t.eq(C.JOBS.MAKE_FLYER.ideal, 10, 'the flyer is due ten days out');
    t.ok(C.JOBS.ZINE && C.JOBS.RADIO && C.JOBS.ADDRESS_RUN, 'the three new jobs have config');
  });

  H.section(t, 'the flyer waits for the bill', () => {
    const s = game('word-bill');
    const show = makeShow(s, 13, 2, 1);
    if (!show) { t.fail('no show'); return; }
    t.eq(SB.Jobs.billDone(s, show), false, 'one band of two said yes: the bill is not done');
    const f = jobOf(s, show, 'MAKE_FLYER');
    t.ok(f && f.window.state === 'EARLY', 'the flyer waits (' + (f && f.window.state) + ')');
    const can = SB.Jobs.canDo(s, f.id, s.clock.day, 'NIGHT');
    t.ok(can.ok === false && can.code === 'NEEDS' && can.missing === 'BILL', 'MAKE_FLYER refuses with NEEDS: BILL');
    t.ok(typeof can.why === 'string' && /yes/.test(can.why), 'and says every band has to say yes: ' + can.why);
    // the second band says yes, ten days out: the flyer is on time until two days later, not late at once
    s.clock.day = show.day - 9;
    show.bill.slots[1].confirmed = true;
    SB.Jobs.ensure(s, show.id);
    t.eq(SB.Jobs.billDone(s, show.id), true, 'every band said yes: the bill is done');
    const w = SB.Jobs.window(s, f.id, s.clock.day);
    t.ok(w.state === 'OPEN' || w.state === 'CLOSING', 'the flyer is open the day the bill is done (' + w.state + ')');
    t.eq(w.idealUntil, s.clock.day + 2, 'and on time two days after the bill was done');
    t.ok(SB.Jobs.window(s, f.id, s.clock.day + 3).state === 'LATE', 'late after that');
    // a locked bill counts as done
    const s2 = game('word-lock');
    const sh2 = makeShow(s2, 13, 2, 0);
    sh2.bill.locked = true; sh2.bill.lockedDay = s2.clock.day;
    t.eq(SB.Jobs.billDone(s2, sh2), true, 'a locked bill is done');
  });

  H.section(t, 'a normal show is never late before it could be', () => {
    const s = game('word-never');
    const show = makeShow(s, 12, 2, 2);
    const jobs = SB.Jobs.forShow(s, show.id);
    const late = jobs.filter(j => j.window.state === 'LATE');
    t.eq(late.map(j => j.type), [], 'nothing is late the day it was booked');
    const flyer = jobOf(s, show, 'MAKE_FLYER');
    t.ok(flyer.window.idealUntil >= show.day - 10, 'the flyer is due no earlier than ten days out');
    const short = makeShow(s, 7, 1, 1);
    t.eq(SB.Jobs.forShow(s, short.id).filter(j => j.window.state === 'LATE').map(j => j.type), [], 'a show a week out: nothing late at booking');
  });

  H.section(t, 'the ways to get the word out: suggested by size, then picked (C.WORD_OUT)', () => {
    const s = game('word-scale');
    const types = show => SB.Jobs.forShow(s, show.id).filter(j => j.status !== 'MOOT').map(j => j.type);
    const low = makeShow(s, 14, 1, 1, 'LOWKEY'), norm = makeShow(s, 15, 2, 2, 'NORMAL'), big = makeShow(s, 20, 3, 3, 'BIG');
    t.ok(types(low).indexOf('ZINE') < 0, 'a low-key show is not offered the zine by default');
    t.ok(types(low).indexOf('ANNOUNCE') >= 0 && types(low).indexOf('PRINT') >= 0, 'but a post, and a print run for its one flyer run');
    t.eq(types(low).filter(x => x === 'FLYER_RUN').length, 1, 'one flyer run');
    t.ok(types(norm).indexOf('ZINE') >= 0 && types(norm).indexOf('RADIO') < 0, 'a normal show adds the zine, no radio');
    t.ok(types(big).indexOf('RADIO') >= 0, 'a big show adds radio');
    ['LISTINGS', 'LOCAL_AD', 'HAND_OUT', 'INVITES', 'WEEK_PUSH', 'MAILING_LIST'].forEach(x =>
      t.ok(types(big).indexOf(x) < 0, x + ' is no job of its own any more (carried by the post, or gone)'));
    t.ok(types(norm).indexOf('ADDRESS_RUN') < 0, 'no address run while the list is empty');
    SB.Outreach.add(s, 10, {});
    SB.Jobs.ensure(s, norm.id);
    t.ok(types(norm).indexOf('ADDRESS_RUN') >= 0, 'an address run once there are names');
    const sheet = SB.Jobs.wordOut(s, norm.id);
    t.eq(sheet.items.map(i => i.key), C.WORD_OUT.ORDER, 'the sheet lists every way, in order');
    t.eq(sheet.items.filter(i => i.picked).map(i => i.key), ['POST', 'FLYERS', 'ZINE', 'ADDRESS'], 'ticked with what suits a normal show');
    t.ok(ok(SB.Jobs.pickWordOut(s, norm.id, ['POST', 'RADIO'])), 'picking the post and the radio');
    t.ok(types(norm).indexOf('ANNOUNCE') >= 0 && types(norm).indexOf('RADIO') >= 0, 'the picked ways are jobs');
    t.ok(types(norm).indexOf('PRINT') < 0 && types(norm).indexOf('FLYER_RUN') < 0 && types(norm).indexOf('ZINE') < 0, 'the rest are not');
    const c = SB.Jobs.postCarries(s, norm, s.clock.day);
    t.ok(c.listings === s.clock.day && c.invites.length === 2 && typeof c.push === 'number', 'the post carries the listings, the invites and the week-of reminder');
  });

  H.section(t, 'the flyer first: the to-do keeps the rest back until it is made', () => {
    const s = game('word-first');
    const show = makeShow(s, 14, 2, 2);
    const listed = () => (SB.Jobs.todo(s).filter(b => b.showId === show.id)[0] || { jobs: [] }).jobs.map(j => j.type);
    t.ok(listed().indexOf('ANNOUNCE') < 0 && listed().indexOf('PRINT') < 0, 'no post or print on the to-do before the flyer');
    t.ok(SB.Jobs.wordOut(s, show.id).ready === false, 'the sheet is not ready');
    show.promo = show.promo || {}; show.promo.flyer = { day: s.clock.day, quality: 1, by: 'player', tba: false };
    t.ok(SB.Jobs.wordOut(s, show.id).ready === true, 'the flyer made: the sheet is ready');
    t.ok(listed().indexOf('ANNOUNCE') >= 0, 'the post is on the to-do');
  });

  H.section(t, 'one rule for the flyer: the mat and the to-do list', () => {
    const s = game('word-rule');
    const show = makeShow(s, 13, 2, 1);
    const listedFlyer = () => ((SB.Jobs.todo(s).filter(b => b.showId === show.id)[0] || { jobs: [] }).jobs.filter(j => j.type === 'MAKE_FLYER')[0]) || null;
    const lf = listedFlyer();
    t.ok(lf && lf.waiting === true, 'a band still waiting: the flyer job is listed as waiting, not as due');
    const fid = jobOf(s, show, 'MAKE_FLYER').id;
    t.ok(SB.Jobs.canDo(s, fid, s.clock.day, 'NIGHT').ok === false, 'and cannot be made');
    show.bill.slots[1].confirmed = true;
    SB.Jobs.ensure(s, show.id);
    t.eq(listedFlyer().waiting, false, 'every band said yes: the job is open');
    // the walkthrough keeps the craft mat shut: the flyer is offered nowhere until the desk opens it
    const keep = SB.Rungs;
    SB.Rungs = Object.assign({}, keep || {}, { locked: (st, id) => ({ locked: id === 'paper', why: 'not yet' }) });
    SB.Jobs.ensure(s, show.id);
    t.eq(listedFlyer().waiting, true, 'mat shut by the desk: the flyer job waits');
    const can = SB.Jobs.canDo(s, fid, s.clock.day, 'NIGHT');
    t.ok(can.ok === false && can.code === 'NEEDS', 'and refuses to be made: ' + can.code);
    SB.Rungs = keep;
    SB.Jobs.ensure(s, show.id);
    t.eq(listedFlyer().waiting, false, 'the mat open again: the job is offered');
  });

  H.section(t, 'a flyer made from the to-do list is the show\'s flyer', () => {
    const s = game('word-made');
    const show = makeShow(s, 13, 2, 2);
    const f = jobOf(s, show, 'MAKE_FLYER');
    SB.Jobs.resolve(s, f.id, { day: s.clock.day, half: 'NIGHT', by: 'player', hours: 2, effort: 'STANDARD' });
    t.ok(show.promo && show.promo.flyer, 'the show has its flyer');
    t.ok(show.flyer && show.flyer.info && show.flyer.info.date === true, 'and the facts it carries, so the card does not say "no flyer yet"');
    if (SB.Card && SB.Card.info) t.eq(SB.Card.info(s, show).made, true, 'the show card sees a made flyer');
    t.eq(SB.Jobs.wordOut(s, show.id).ready, true, 'and the sheet of ways is ready');
  });

  H.section(t, 'a way that is too late is never ticked (the zine on a show three days out)', () => {
    const s = game('word-late');
    const show = makeShow(s, 3, 2, 2, 'NORMAL');
    show.promo = show.promo || {}; show.promo.flyer = { day: s.clock.day, quality: 1, by: 'player', tba: false };
    SB.Jobs.ensure(s, show.id);
    const sheet = SB.Jobs.wordOut(s, show.id), zine = sheet.items.filter(i => i.key === 'ZINE')[0];
    t.ok(zine && zine.ok === false && zine.code === 'LATE' && zine.picked === false, 'the zine: too late and not ticked (' + JSON.stringify(zine && { picked: zine.picked, code: zine.code }) + ')');
    t.ok(sheet.items.filter(i => i.key !== 'ZINE' && i.key !== 'RADIO' && i.picked).length > 0, 'the ways that still fit stay ticked');
    const types = SB.Jobs.forShow(s, show.id).filter(j => j.status !== 'MOOT').map(j => j.type);
    t.ok(types.indexOf('ZINE') < 0, 'no zine job on the list');
    t.ok(!(SB.Jobs.todo(s).filter(b => b.showId === show.id)[0] || { jobs: [] }).jobs.some(j => j.type === 'ZINE'), 'nor on the to-do');
    // a way already started stays ticked
    const far = makeShow(s, 20, 2, 2, 'NORMAL');
    t.ok(SB.Jobs.wordOut(s, far.id).items.filter(i => i.key === 'ZINE')[0].picked, 'twenty days out the zine is ticked');
  });

  H.section(t, 'the address list', () => {
    const s = game('word-list');
    t.eq(SB.Outreach.size(s), 0, 'an old game has an empty list');
    const h0 = SB.Outreach.hours(s);
    SB.Outreach.add(s, 30, { gen: [0, 1, 0] });
    t.eq(SB.Outreach.size(s), 30, 'thirty names');
    t.ok(SB.Outreach.list(s).every(e => e.gen === 1 && typeof e.id === 'string' && e.came === 0), 'each name has an id, its generation and no shows yet');
    t.ok(SB.Outreach.hours(s) > h0 && SB.Outreach.hours(s) <= C.MARKET.LIST.maxHours, 'the run takes longer with more names, capped');
    SB.Outreach.add(s, 1000, {});
    t.ok(SB.Outreach.hours(s) === C.MARKET.LIST.maxHours, 'never more than the cap');
    const show = makeShow(s, 14, 2, 2);
    t.near(SB.Outreach.expected(s, show, 'ADDRESS_RUN'), SB.Outreach.size(s) * C.MARKET.LIST.come, 1, 'flyered by hand, a name comes at LIST.come');
    t.ok(SB.Outreach.expected(s, show, 'ZINE') > 0 && SB.Outreach.expected(s, show, 'RADIO') > 0, 'the zine and the radio bring someone');
    const split = SB.Outreach.split(s, 'RADIO');
    t.near(split[0] + split[1] + split[2], 1, 1e-9, 'the split sums to one');
    // after a show: names off the sheet, once
    const s2 = game('word-sheet');
    const sh = makeShow(s2, 8, 2, 2);
    sh.result = { heads: 60 };
    const recs = SB.Outreach.afterShow(s2, sh);
    const n = SB.Outreach.size(s2);
    t.ok(n >= C.MARKET.LIST.perShow[0] && n <= C.MARKET.LIST.perShow[1], 'a few names off the sign-up sheet (' + n + ')');
    t.ok(recs.length === 1 && recs[0].t === 'NEWS' && recs[0].text.length > 0, 'and a line says so (news for the week)');
    SB.Outreach.afterShow(s2, sh);
    t.eq(SB.Outreach.size(s2), n, 'the sheet is read once a show');
    sh.door.sheet = false;
    const sh3 = makeShow(s2, 9, 1, 1); sh3.door.sheet = false; sh3.result = { heads: 60 };
    SB.Outreach.afterShow(s2, sh3);
    t.eq(SB.Outreach.size(s2), n, 'no sheet at the door, no names');
    // churn: slow
    const s3 = game('word-churn');
    SB.Outreach.add(s3, 100, {});
    for (let d = 0; d < 70; d++) SB.Outreach.daily(s3, d);
    const left = SB.Outreach.size(s3);
    t.ok(left < 100 && left > 70, 'ten weeks thin the list a little (' + left + ' of 100)');
  });

  H.section(t, 'zine, radio and the address run write direct', () => {
    const s = game('word-direct');
    SB.Outreach.add(s, 20, {});
    const show = makeShow(s, 20, 2, 2, 'BIG');
    s.week && (s.player.dayJob = 'NONE');
    const flyer = jobOf(s, show, 'MAKE_FLYER');
    SB.Jobs.resolve(s, flyer.id, { day: s.clock.day, by: 'player', effort: 'ROUGH' });
    t.ok(show.promo.flyer && show.promo.flyer.tba === false, 'the flyer has every band on it (not TBA)');
    ['ZINE', 'RADIO'].forEach(type => {
      const j = jobOf(s, show, type);
      const recs = SB.Jobs.resolve(s, j.id, { day: s.clock.day, by: 'player' });
      t.ok(recs.some(r => r.t === 'JOB_DONE'), type + ' is done');
      t.near(show.promo.direct[type], SB.Outreach.expected(s, show, type), 0.05, type + ' writes the heads it brings');
    });
    const print = jobOf(s, show, 'PRINT');
    SB.Jobs.resolve(s, print.id, { day: s.clock.day + 1, by: 'player' });
    const run = jobOf(s, show, 'ADDRESS_RUN');
    t.eq(run.hours, SB.Outreach.hours(s), 'the address run takes Outreach.hours');
    const day = show.day - 2;   // late: two days out
    SB.Jobs.resolve(s, run.id, { day: day, by: 'player' });
    t.near(show.promo.direct.ADDRESS_RUN, SB.Outreach.expected(s, show, 'ADDRESS_RUN') * C.MARKET.late, 0.05, 'a late address run is worth less');
    t.eq(show.promo.addressRun.ids.length, 20, 'and it remembers who was flyered');
    // a show booked inside the zine's deadline never had it
    const s2 = game('word-moot');
    const sh = makeShow(s2, 9, 1, 1);
    s2.clock.day += 0;
    SB.Jobs.refreshAll(s2);
    const z = SB.Jobs.forShow(s2, sh.id).filter(j => j.type === 'ZINE')[0];
    t.ok(z && z.status === 'MOOT', 'booked nine days out: no zine, and no "you skipped it" line (' + (z && z.status) + ')');
  });

  H.section(t, 'the to-do list and the feed', () => {
    const s = game('word-todo');
    for (let g = 0; g < 40 && !(s.clock.stop && s.clock.stop.kind === 'EVENING'); g++) {
      const r = SB.Week.step(s);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
    }
    const a = makeShow(s, 14, 2, 2), b = makeShow(s, 8, 1, 1);
    const list = SB.Jobs.todo(s);
    t.ok(list.length >= 2, 'one group a show');
    t.eq(list[0].showId, b.id, 'the nearest show first');
    t.ok(list.every(g => typeof g.title === 'string' && g.title.length && typeof g.day === 'number'), 'each with a title and its day');
    const v = list[0].jobs[0];
    t.ok(v && typeof v.hours === 'number' && 'due' in v && typeof v.windowState === 'string' && v.tonight && typeof v.tonight.ok === 'boolean', 'each job: hours, due day, window, and whether it fits tonight');
    t.ok(list.every(g => g.jobs.every(j => j.mode === 'HOURS')), 'only jobs done with hours');
    t.ok(list.some(g => g.jobs.some(j => j.tonight.ok)), 'something can be done tonight');
    // the feed: offered only when it has something new
    t.ok(!SB.Evening.list(s).some(x => x.type === 'FEED') || (SB.Feed && SB.Feed.fresh && SB.Feed.fresh(s)), 'no feed entry with nothing new');
    const keep = SB.Feed;
    SB.Feed = Object.assign({}, keep || {}, { fresh: () => true });
    const fe = SB.Evening.list(s).filter(x => x.type === 'FEED')[0];
    t.ok(fe && fe.hours === 0 && fe.opens === 'feed' && fe.ok, 'with new posts: "See what people posted", no hours, opens the feed');
    t.ok(fe && !/[A-Z]{2,}_/.test(fe.label) && fe.label.length > 0, 'in plain words: ' + (fe && fe.label));
    const left = SB.Week.tonight(s).left;
    const r = SB.Evening.doIt(s, 'FEED');
    t.ok(ok(r) && r.opens === 'feed' && SB.Week.tonight(s).left === left, 'pressing it opens the feed and spends nothing');
    SB.Feed = keep;
  });

  H.section(t, 'the daily step calls the new modules in order', () => {
    const s = game('word-daily');
    const order = [], keep = { Card: SB.Card, Feed: SB.Feed, Outreach: SB.Outreach };
    SB.Card = { daily: () => { order.push('Card'); return [{ t: 'NOTE', day: 0, half: 'DAY', text: 'card' }]; } };
    SB.Feed = Object.assign({}, keep.Feed || {}, { daily: () => { order.push('Feed'); return []; } });
    SB.Outreach = Object.assign({}, keep.Outreach, { daily: (st) => { order.push('Outreach'); return keep.Outreach.daily(st); } });
    let saw = false;
    for (let g = 0; g < 40 && order.length < 3; g++) {
      if (s.clock.stop && s.clock.stop.kind === 'EVENING') SB.Week.endNight(s);
      const r = SB.Week.step(s);
      if ((r.records || []).some(x => x.text === 'card')) saw = true;
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
    }
    Object.assign(SB, keep);
    t.eq(order.slice(0, 3), ['Card', 'Feed', 'Outreach'], 'Card, then Feed, then Outreach, each morning');
    t.ok(saw, 'their records are the day\'s records');
  });
};
