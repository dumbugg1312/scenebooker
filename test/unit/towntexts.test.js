'use strict';
// towntexts.test — bigger moves B1, B2 and B5, lane w2-texts (design/playtest/round4/bigger/build-calls.md):
//   * the six events (three deals from the town's bookers, three favours coming due) exist as data: two wordings, 35 words at most,
//     each option says what the press does and what it costs, and none of them is drawn by the week;
//   * with a payback due the evening raises exactly one decision: YES calls SB.People.payback and spends the hours, NO takes
//     the trust, and when the hours do not fit YES is greyed with the reason and the payback stays due;
//   * with a deal from SB.Rooms.dealTonight the decision carries the deal, and each answer returns the engine's own sentence;
//   * no deal and no payback while walking or on a show night; a night never gets two of the three;
//   * the week's ordinary events for a seed are the same with and without a deal pending;
//   * walkRequest asks for a night 12 to 16 days after the guided show.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Director', 'Effects', 'Rooms', 'People', 'Week', 'Requests', 'Shows'], 'the town texts')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const E = SB.Enums, EV = SB.Content.events || [];
  const byId = {}; EV.forEach(e => { byId[e.id] = e; });
  const IDS = ['TOWN_SPARE_NIGHT', 'TOWN_SHARE_BAND', 'TOWN_CLASH', 'PAYBACK_HELP', 'PAYBACK_RIDE', 'PAYBACK_SLOT'];
  const words = s => String(s).replace(/\{[^}]*\}/g, 'x x x').split(/\s+/).filter(Boolean).length;
  const picks = s => { const m = /\[([^\]]*)\]/.exec(s); return m ? m[1].split(' | ') : []; };
  const F = SB.People.FAVOUR;

  /* ---------------- the content ---------------- */

  H.section(t, 'the six events', () => {
    const want = { TOWN_SPARE_NIGHT: 'TAKE PASS', TOWN_SHARE_BAND: 'TAKE PASS', TOWN_CLASH: 'ASK_MOVE SHARE LEAVE', PAYBACK_HELP: 'YES NO', PAYBACK_RIDE: 'YES NO', PAYBACK_SLOT: 'YES NO' };
    IDS.forEach(id => {
      const ev = byId[id];
      if (!ev) { t.fail(id + ' is missing'); return; }
      t.eq(ev.options.map(o => o.id).join(' '), want[id], id + ': the answers');
      t.eq([ev.when, ev.tier, ev.weight, ev.cooldown, ev.telegraph, ev.replaces], ['WEEK', 'GENTLE', 0, 0, null, null], id + ': kept out of the ordinary draw by its own numbers');
      t.ok(ev.town === true || ev.payback === true, id + ': marked town or payback');
      const two = picks(ev.body);
      t.eq(two.length, 2, id + ': two wordings in one [a | b] pick');
      two.forEach(w => t.ok(words(ev.body.replace(/\[[^\]]*\]/, w)) <= 35, id + ': at most 35 words in each wording (' + words(ev.body.replace(/\[[^\]]*\]/, w)) + ')'));
      ev.options.forEach(o => {
        t.ok(o.label && o.likely && o.result, id + '.' + o.id + ': a label, what it costs and a one-sentence result');
        t.eq(o.effects, [{ op: 'NOTHING' }], id + '.' + o.id + ': nothing is applied twice, the engine answers');
        t.ok(!/\bhat\b|take less/i.test(o.label + ' ' + o.likely + ' ' + o.result), id + '.' + o.id + ': no hat and nobody takes less');
      });
    });
    t.eq(byId.TOWN_SPARE_NIGHT.bind.join(), 'booker,room', 'a spare night binds the booker and the room');
    t.eq(byId.TOWN_CLASH.bind.join(), 'show,booker,room', 'a clash binds the show, the booker and their room');
    t.eq(byId.PAYBACK_SLOT.bind.join(), 'person,band', 'a slot binds the person and their band');
    t.ok(!!byId.HOLD_CHALLENGED && !!byId.SMALL_FOOD, 'the old booker events and the small texts are still there');
  });

  /* ---------------- fixtures ---------------- */

  /* a game on its first free evening */
  function toEvening(s) {
    for (let g = 0; g < 80; g++) {
      const st = s.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(s);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(s, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
      else if (r.stop && r.stop.kind === 'SHOW_NIGHT') SB.Night.auto(s, r.stop.showId, { settle: 'FAIR' });
      else if (r.stop && r.stop.kind === 'END_OF_WEEK') { SB.Week.close(s); const rep = s.week.report; if (rep && rep.bills) SB.Week.payBills(s, {}); SB.Week.nextWeek(s); }
    }
    return null;
  }
  const evening = seed => { const s = H.newGame(SB, { seed: seed, tutorial: false }); toEvening(s); s.player.showsPlayed = 1; return s; };
  const night = s => s.clock.day;
  const live = (s, dec) => s.director.live[dec.id];
  /* somebody the player has met, and what they are owed */
  function owe(s, kind, extra) {
    const id = Object.keys(s.people).filter(x => !s.people[x].state || s.people[x].state === 'ACTIVE').sort()[0], p = s.people[id];
    p.rel = 50; p.favors = -1; p.first = p.first || 'Sam';
    p.payback = Object.assign({ kind: kind, due: night(s) - 1, state: 'DUE', bandId: null, from: kind === 'RIDE' ? 'DOOR' : 'SOUND', showId: null }, extra || {});
    return id;
  }
  const due = s => SB.Director.due(s, night(s), 'NIGHT');

  /* the town, for the deals: the same setup as town.test */
  function townRun(seed, weeks) {
    const s = H.newGame(SB, { seed: seed, tutorial: false });
    for (let w = 0; w < weeks; w++) {
      for (let d = w * 7; d < w * 7 + 7; d++) { s.clock.day = d; s.clock.week = w; SB.Rooms.daily(s, d); }
      SB.Rooms.weekly(s);
    }
    return s;
  }
  const dealGame = seed => { const s = townRun(seed, 1); s.clock.day = 7; s.clock.week = 1; s.player.showsPlayed = 1; return s; };
  function playerShow(s, day) {
    const house = Object.keys(s.rooms).filter(id => s.rooms[id].kind === 'HOUSE' && !s.rooms[id].calendar[day])[0];
    const mk = SB.Shows.create(s, { own: true, days: [Math.max(day, s.clock.day + 1)] }), show = s.shows[mk.showId];
    show.day = day; show.roomId = house; show.status = 'CONFIRMED'; show.confirmedDay = s.clock.day;
    s.rooms[house].calendar[day] = { state: 'CONFIRMED', holds: [{ by: 'player', state: 'CONFIRMED', since: s.clock.day, expires: null, showId: show.id }] };
    return show;
  }
  const townShowAhead = (s, min) => s.otherShows.filter(o => o.status === 'CONFIRMED' && o.roomId && o.day >= s.clock.day + (min || 4)).sort((a, b) => a.day - b.day)[0];

  /* ---------------- a favour comes due ---------------- */

  H.section(t, 'a payback: one decision, YES spends the hours', () => {
    const s = evening('texts-help');
    t.eq(due(s), null, 'nothing is due, nothing comes');
    const id = owe(s, 'HELP'), name = s.people[id].first;
    const dec = due(s);
    t.ok(!!dec && dec.eventId === 'PAYBACK_HELP', 'the favour that came due is put to the player tonight');
    if (!dec) return;
    t.eq(dec.kind, E.DECISION.INTERRUPT, 'as an interruption');
    t.eq(dec.options.map(o => o.id).join(' '), 'YES NO', 'two answers');
    t.ok(dec.body.indexOf(name) === 0, 'in the person\'s own words, with their name');
    t.ok(/likely|hours/.test(dec.options[0].likely) && dec.options[0].likely.indexOf(String(F.hours.HELP)) >= 0, 'YES says what it costs: the hours');
    t.ok(dec.options.every(o => o.enabled), 'both answers are open when the hours fit');
    t.eq(live(s, dec).personId, id, 'the person is kept on the live record');
    t.eq(s.director.textDay, night(s), 'tonight is remembered');
    t.eq(due(s), null, 'asked again the same night, nothing more comes');
    const spent0 = SB.Week.tonight(s).spent, rel0 = s.people[id].rel;
    const recs = SB.Director.resolve(s, dec, 'YES');
    t.eq(recs[0].t, E.REC.CHOICE, 'the CHOICE record comes first');
    t.ok(recs.length > 1, 'then the engine\'s own records');
    t.eq(SB.Week.tonight(s).spent, spent0 + F.hours.HELP, 'YES spent the hours tonight');
    t.eq(s.people[id].payback.state, 'PAID', 'the favour is paid');
    t.eq(s.people[id].rel, rel0 + F.yesTrust, 'and the person likes you better');
    t.ok(recs[0].text.length > 10 && recs[0].text.indexOf(name) >= 0, 'the result line is the engine\'s sentence: ' + recs[0].text);
    t.eq(s.director.live[dec.id], undefined, 'the live record is gone');
  });

  H.section(t, 'a payback: NO takes the trust', () => {
    const s = evening('texts-no');
    const id = owe(s, 'RIDE'), rel0 = s.people[id].rel, spent0 = SB.Week.tonight(s).spent;
    const dec = due(s);
    t.ok(!!dec && dec.eventId === 'PAYBACK_RIDE', 'a ride');
    if (!dec) return;
    s.clock.stop = { kind: E.STOP.DECISION, decision: dec };
    const step = SB.Week.decide(s, dec.id, 'NO');
    t.ok(step && step.ok !== false, 'a screen answers through Week.decide');
    const recs = step.records.filter(r => r.t === E.REC.CHOICE);
    t.eq(recs.length, 1, 'the CHOICE record is in the step');
    t.eq(s.people[id].rel, rel0 + F.noTrust, 'NO costs ' + Math.abs(F.noTrust) + ' trust');
    t.eq(s.people[id].payback.state, 'REFUSED', 'the favour is closed');
    t.eq(SB.Week.tonight(s).spent, spent0, 'and takes no hours');
    t.ok(recs[0].text.length > 5, 'with a line to say so');
    t.eq(SB.People.paybackDue(s, night(s)).length, 0, 'it is not asked again');
  });

  H.section(t, 'a payback whose hours do not fit', () => {
    const s = evening('texts-nofit');
    const id = owe(s, 'HELP');
    for (let i = 0; i < 14 && SB.Week.fits(s, F.hours.HELP).ok !== false; i++) SB.Week.spend(s, 1);
    t.eq(SB.Week.fits(s, F.hours.HELP).ok, false, 'tonight has no hours left for it');
    const dec = due(s);
    if (!dec) { t.fail('a payback that does not fit is still put'); return; }
    const yes = dec.options.filter(o => o.id === 'YES')[0], no = dec.options.filter(o => o.id === 'NO')[0];
    t.eq(yes.enabled, false, 'YES is greyed');
    t.eq(yes.why, SB.People.paybackCan(s, id).why, 'with the reason paybackCan gives');
    t.ok(!!yes.why && yes.why.length > 5, 'in words');
    t.eq(no.enabled, true, 'NO is open');
    const spent0 = SB.Week.tonight(s).spent, stop0 = s.clock.stop;
    s.clock.stop = { kind: E.STOP.DECISION, decision: dec };
    const step = SB.Week.decide(s, dec.id, 'YES');
    t.ok(step && step.ok === false, 'Week.decide refuses the greyed answer when a screen presses it');
    s.clock.stop = stop0;
    const recs = SB.Director.resolve(s, dec, 'YES');
    t.eq(s.people[id].payback.state, 'DUE', 'forced through, the payback stays due');
    t.eq(SB.Week.tonight(s).spent, spent0, 'nothing was spent');
    t.eq(recs.length, 1, 'only the CHOICE record');
    t.eq(recs[0].text, SB.People.paybackCan(s, id).why, 'its result is the refusal\'s reason');
  });

  H.section(t, 'a slot for their band', () => {
    const s = evening('texts-slot');
    const mk = SB.Shows.create(s, { own: true, days: [night(s) + 9] });
    const show = s.shows[mk.showId]; show.status = 'CONFIRMED'; show.day = night(s) + 9;
    const bid = Object.keys(s.bands).filter(b => s.bands[b].local)[0];
    const id = owe(s, 'SLOT', { bandId: bid, from: 'FLOOR' });
    const dec = due(s);
    t.ok(!!dec && dec.eventId === 'PAYBACK_SLOT', 'the band\'s favour is put');
    if (!dec) return;
    t.ok(dec.body.indexOf(s.bands[bid].name) >= 0, 'it names the band');
    t.ok(dec.options[0].label.indexOf(s.bands[bid].name) >= 0, 'and so does the button');
    t.ok(dec.options.every(o => o.enabled), 'with a show that has room, YES is open');
    SB.Director.resolve(s, dec, 'YES');
    t.ok(show.bill.slots.some(x => x.bandId === bid), 'YES put the band on the show');
    t.eq(s.people[id].payback.state, 'PAID', 'paid');
    /* no show with room: greyed with the reason */
    const s2 = evening('texts-slot2');
    const b2 = Object.keys(s2.bands).filter(b => s2.bands[b].local)[0];
    owe(s2, 'SLOT', { bandId: b2 });
    t.eq(due(s2), null, 'a slot waits for a show with room (paybackDue does not list it)');
  });

  /* ---------------- the town's deals ---------------- */

  H.section(t, 'a clash: three answers, the engine answers', () => {
    const s = dealGame('texts-clash');
    const o = townShowAhead(s, 6), show = playerShow(s, o.day);
    const dec = SB.Director.due(s, s.clock.day, 'NIGHT');
    t.ok(!!dec && dec.eventId === 'TOWN_CLASH', 'the clash is put as a text');
    if (!dec) return;
    t.eq(dec.options.map(x => x.id).join(' '), 'ASK_MOVE SHARE LEAVE', 'all three answers are on it');
    t.ok(dec.options.every(x => x.enabled && x.label && x.likely), 'each open, each with a label and what it costs');
    const deal = s.town.deals.filter(d => d.status === 'OPEN')[0];
    t.eq(live(s, dec).dealId, deal.id, 'the deal is kept on the live record');
    t.eq(dec.showId, show.id, 'the decision is about the player\'s show');
    const booker = s.people[deal.bookerId].first, room = s.rooms[o.roomId].name;
    t.ok(dec.body.indexOf(booker) === 0 && dec.body.indexOf(room) > 0, 'the booker and their room are named');
    t.ok(dec.body.indexOf(SB.time.fmt(o.day, 'dow')) > 0, 'with the night of the deal: ' + dec.body);
    t.ok(!!(o.headliner || '') ? dec.body.indexOf(o.headliner) > 0 : true, 'and their headliner');
    const recs = SB.Director.resolve(s, dec, 'SHARE');
    t.eq(recs[0].t, E.REC.CHOICE, 'the CHOICE record first');
    t.ok(recs[0].text.indexOf('flyer') > 0, 'the engine\'s sentence is the result: ' + recs[0].text);
    t.near(show.mods.headsMul, 1.03, 1e-9, 'sharing flyers did its work (x1.03)');
    t.eq(s.town.deals.filter(d => d.id === deal.id)[0].status, 'TAKEN', 'the deal is answered');
    t.eq(SB.Director.due(s, s.clock.day, 'NIGHT'), null, 'nothing more tonight');
    /* ASK_MOVE and LEAVE through Week.decide */
    const s2 = dealGame('texts-clash2');
    const o2 = townShowAhead(s2, 6); playerShow(s2, o2.day);
    const dec2 = SB.Director.due(s2, s2.clock.day, 'NIGHT');
    const r2 = SB.Director.resolve(s2, dec2, 'ASK_MOVE');
    t.ok(/move|keeping/.test(r2[0].text), 'ASK_MOVE says whether they moved: ' + r2[0].text);
  });

  H.section(t, 'a spare night and a shared band', () => {
    const s = dealGame('texts-spare');
    s.money.fund = 2000;
    const hall = Object.keys(s.rooms).filter(id => s.rooms[id].packId === 'lodge')[0];
    const bid = Object.keys(s.bookers).filter(id => (s.bookers[id].homeRooms || []).indexOf(hall) >= 0)[0];
    s.rooms[hall].ownerRel = 60;
    s.otherShows.forEach(o => { if (o.bookerId === bid && o.status === 'HELD' && o.hid) o.hid.firm = true; });
    const real = SB.Rooms.dealTonight;
    SB.Rooms.dealTonight = st => SB.Rooms.spareFrom(st, bid);
    let dec;
    try { dec = SB.Director.due(s, s.clock.day, 'NIGHT'); } finally { SB.Rooms.dealTonight = real; }
    t.ok(!!dec && dec.eventId === 'TOWN_SPARE_NIGHT', 'a spare night is put as a text');
    if (!dec) return;
    t.eq(dec.options.map(x => x.id).join(' '), 'TAKE PASS', 'take it or pass');
    const deal = s.town.deals.filter(d => d.status === 'OPEN')[0];
    t.ok(dec.body.indexOf(SB.time.fmt(deal.day, 'dow')) > 0 && dec.body.indexOf(s.rooms[hall].name) > 0, 'it names the room and the night of the deal, not tonight: ' + dec.body);
    t.eq(dec.showId, null, 'there is no show of the player\'s yet');
    const shows0 = Object.keys(s.shows).length;
    const recs = SB.Director.resolve(s, dec, 'TAKE');
    t.eq(Object.keys(s.shows).length, shows0 + 1, 'TAKE booked a show of the player\'s own');
    t.ok(/booked/.test(recs[0].text), 'the engine\'s sentence is the result: ' + recs[0].text);
    t.ok(recs.length > 1, 'the hold records come after the CHOICE');

    const s2 = dealGame('texts-share');
    const b2 = Object.keys(s2.bookers).sort()[1];
    s2.people[b2].rel = 50; s2.bookers[b2].rel = 50;
    let got = null, nights = 0;
    for (; nights < 400 && !got; nights++) {
      s2.clock.day += 1; s2.clock.week = SB.time.week(s2.clock.day);
      SB.Rooms.daily(s2, s2.clock.day);
      if (SB.time.dow(s2.clock.day) === 6) SB.Rooms.weekly(s2);
      const d = SB.Director.due(s2, s2.clock.day, 'NIGHT');
      if (d && d.eventId === 'TOWN_SHARE_BAND') got = d;
      else if (d && d.eventId && /^TOWN_/.test(d.eventId)) SB.Director.resolve(s2, d, d.options[d.options.length - 1].id);
    }
    t.ok(!!got, 'a booker who likes you shares a touring band sooner or later (' + nights + ' nights)');
    if (!got) return;
    const before = Object.keys(s2.requests).length;
    const r = SB.Director.resolve(s2, got, 'TAKE');
    t.eq(Object.keys(s2.requests).length, before + 1, 'TAKE brought a request in');
    t.ok(/phone/.test(r[0].text), 'the band\'s message is on the phone: ' + r[0].text);
    t.eq(s2.bookers[b2].owed, 1, 'and one is owed');
  });

  /* ---------------- when they do not come ---------------- */

  H.section(t, 'not while walking, not on a show night', () => {
    const s = evening('texts-walk');
    owe(s, 'HELP');
    const T = SB.Tutorial, w = T.walking;
    try { T.walking = () => true; t.eq(due(s), null, 'a payback does not come while the first show is walked through'); } finally { T.walking = w; }
    t.ok(!!due(s), 'and it comes when the walkthrough is over');
    const s2 = evening('texts-showtonight');
    owe(s2, 'RIDE');
    const mine = playerShow(s2, night(s2));
    t.eq(SB.Director.due(s2, night(s2), 'NIGHT'), null, 'a payback does not come on a night of the player\'s own show');
    mine.status = 'CANCELLED';
    t.ok(!!SB.Director.due(s2, night(s2), 'NIGHT'), 'it comes on a free night');
    const s3 = dealGame('texts-showdeal');
    const o = townShowAhead(s3, 6); playerShow(s3, o.day);
    const here = playerShow(s3, s3.clock.day);
    t.eq(SB.Director.due(s3, s3.clock.day, 'NIGHT'), null, 'a deal does not come on a night of the player\'s own show');
    here.status = 'CANCELLED';
    t.ok(!!SB.Director.due(s3, s3.clock.day, 'NIGHT'), 'it comes the next free night');
    const s4 = evening('texts-day');
    owe(s4, 'HELP');
    t.eq(SB.Director.due(s4, night(s4), 'DAY'), null, 'only on an evening');
  });

  H.section(t, 'a night never gets two of the three', () => {
    const s = dealGame('texts-one');
    const o = townShowAhead(s, 6);
    playerShow(s, o.day);
    owe(s, 'RIDE');
    const dec = SB.Director.due(s, s.clock.day, 'NIGHT');
    t.ok(!!dec && dec.eventId === 'PAYBACK_RIDE', 'the favour comes first');
    t.eq(s.town.dealDay, undefined, 'and the town was not asked tonight');
    SB.Director.resolve(s, dec, 'NO');
    t.eq(SB.Director.due(s, s.clock.day, 'NIGHT'), null, 'the deal waits for another night');
    s.clock.day += 1;
    const d2 = SB.Director.due(s, s.clock.day, 'NIGHT');
    t.ok(!!d2 && d2.eventId === 'TOWN_CLASH', 'the next night the deal comes');
    t.eq(SB.Director.due(s, s.clock.day, 'NIGHT'), null, 'and then nothing else that night');
    /* two paybacks due: one a night */
    const s2 = evening('texts-two');
    const ids = Object.keys(s2.people).filter(x => !s2.people[x].state || s2.people[x].state === 'ACTIVE').sort().slice(0, 2);
    ids.forEach((x, i) => { s2.people[x].rel = 50; s2.people[x].payback = { kind: 'HELP', due: night(s2) - 1 - i, state: 'DUE', bandId: null, from: 'SOUND', showId: null }; });
    const a = due(s2);
    SB.Director.resolve(s2, a, 'NO');
    t.eq(due(s2), null, 'a second payback waits for the next night');
    s2.clock.day += 1;
    t.ok(!!due(s2), 'and comes then');
  });

  H.section(t, 'an old save, and the ordinary draw', () => {
    const s = evening('texts-old');
    delete s.director.textDay; delete s.town;
    let ok = true; try { due(s); } catch (e) { ok = false; t.fail('due threw on an old save: ' + e.message); }
    t.ok(ok, 'a director with no textDay and no town goes on');
    /* the week's events are the same with and without a deal pending */
    const mk = (withDeal) => {
      const g = dealGame('texts-draw');
      const o = townShowAhead(g, 6); playerShow(g, o.day);
      if (withDeal) t.ok(!!SB.Rooms.dealTonight(g), 'a deal is pending');
      for (let w = 2; w < 6; w++) { g.clock.day = w * 7; g.clock.week = w; SB.Director.planWeek(g); }
      return JSON.stringify(g.director.queue.map(q => [q.eventId, q.day, q.half]));
    };
    t.eq(mk(true), mk(false), 'the week\'s ordinary events are the same with and without a deal pending');
    t.ok(!/TOWN_|PAYBACK_/.test(mk(false)), 'and none of these six is ever drawn by the week');
  });

  /* ---------------- show 2, about two weeks out ---------------- */

  H.section(t, 'the band that writes during show 1 asks for a night two weeks on', () => {
    const T = SB.Tutorial, w = T.walking, l = T.lets, so = T.showOf;
    const min = SB.Config.VENUE.minLead;
    try {
      const gaps = [];
      for (let i = 0; i < 8; i++) {
        const s = H.newGame(SB, { seed: 'texts-two-weeks-' + i, tutorial: false });
        T.walking = () => true; T.lets = (st, what) => what === 'REQUEST';
        const g = { day: s.clock.day + 3 + (i % 3) };
        T.showOf = () => g;
        const id = SB.Director.due(s, s.clock.day, 'DAY') || null;
        const rid = s.director.walkRequest;
        const q = rid && s.requests[rid];
        if (!q) { t.fail('no request came in (seed ' + i + ')'); continue; }
        gaps.push(q.dates[0] - g.day);
        t.ok(q.dates[0] - s.clock.day >= min, 'seed ' + i + ': never under the minimum lead');
      }
      t.ok(gaps.length === 8 && gaps.every(x => x >= 12 && x <= 16), '12 to 16 days after the guided show (' + gaps.join(', ') + ')');
    } finally { T.walking = w; if (l) T.lets = l; else delete T.lets; if (so) T.showOf = so; else delete T.showOf; }
  });
};
