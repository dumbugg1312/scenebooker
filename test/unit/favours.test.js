'use strict';
// favours.test — B2: a person you meet offers one real thing for a show and asks for something back later.
//   * SB.People.offer: made once, its kind follows the roles; offers(state, showId).can says what can be taken up and why not;
//   * takeUp puts the person (or their band) on the show, the PA is free at the settle, and the favour counter goes to -1;
//   * a cancelled show, or a job given to someone else, opens the offer again;
//   * after the show the payback is due 10 to 24 days later: yes spends the hours and clears it, no costs 4 trust,
//     a SLOT waits for a show with room, and an ask nobody answers lapses quietly.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['People', 'Shows', 'Week', 'Night', 'WorldGen', 'Bands'], 'the favours')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const F = SB.People.FAVOUR;

  const mk = (state, id, roles, extra) => {
    state.people[id] = Object.assign({
      id: id, first: 'Fav' + id, last: 'Fixture', nick: null, born: 1995, gen: 1, zoneId: 'city', place: null,
      state: 'ACTIVE', roles: roles, bands: [], pastBands: [], instrument: null, rel: null, relLog: [], met: null,
      taste: { loves: [], wont: null }, wants: 'CASH', rate: 60, favors: 0, jobs: 0, last: [], asked: 0,
      ownerOf: null, ownerKind: null, regularType: null, originShowId: null, listed: null,
      hid: { reliability: 1, skill: {}, harm: false }
    }, extra || {});
    return state.people[id];
  };
  const golden1 = () => { const f = golden.build(SB, { notebook: true }); f.show.bill.locked = false; f.state.ids.b = 40; f.state.ids.p = 90; return f; };   // the fixture's id counters sit below its own bands
  const offerFor = (f, id, roles, extra) => { mk(f.state, id, roles, extra); SB.People.meet(f.state, id, 'EVENING'); return SB.People.offer(f.state, id); };
  const row = (f, id, showId) => SB.People.offers(f.state, showId).filter(o => o.personId === id)[0];

  /* a real game on its first free evening, for the payback (it spends tonight's hours) */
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
  const game = seed => { const s = H.newGame(SB, { seed: seed, tutorial: false }); toEvening(s); return s; };

  H.section(t, 'the offer: one a person, and its kind follows the roles', () => {
    const f = golden1(), s = f.state;
    const kinds = [['za1', ['SOUND'], 'SOUND'], ['za2', ['LODGING'], 'FLOOR'], ['za3', ['MUSICIAN'], 'BAND'], ['za4', ['FLOOR'], 'DOOR'],
                   ['za5', ['REGULAR'], 'DOOR'], ['za6', ['ARTIST'], 'DOOR'], ['za7', ['MUSICIAN', 'SOUND'], 'SOUND'], ['za8', ['RUNNER', 'LODGING'], 'FLOOR']];
    kinds.forEach(k => {
      const o = offerFor(f, k[0], k[1]);
      t.eq(o.kind, k[2], k[1].join('+') + ' offers ' + k[2]);
      t.eq([o.state, o.showId, o.bandId, typeof o.day], ['OPEN', null, null, 'number'], 'it is open, for no show yet');
    });
    const a1 = s.people.za1;
    a1.roles = ['REGULAR'];
    t.eq(SB.People.offer(s, 'za1').kind, 'SOUND', 'asked again, it is the same offer: one a person, ever');
    t.ok(SB.People.offer(s, 'za1') === a1.offer, 'the same object');
    t.eq(s.people.p41.offer, undefined, 'a hired sound person never met on an evening has none');
    const all = SB.People.offers(s);
    t.eq(all.length, 8, 'every open offer is listed without a show');
    t.ok(all.every(o => o.line.length > 10 && o.can === false && o.why === '' && o.name), 'each has its own sentence, and can is false with no show');
    t.eq(row(f, 'za1').line, SB.People.offers(s).filter(o => o.personId === 'za1')[0].line, 'the sentence never changes');
    t.ok(/PA|board|speakers/i.test(row(f, 'za1').line), 'a sound person talks about sound');
    t.ok(/floor|couch|sleep|living room|apartment/i.test(row(f, 'za2').line), 'a floor person about a floor');
  });

  H.section(t, 'can: each kind says what stops it, in plain words', () => {
    const f = golden1(), s = f.state, show = f.show;
    ['zd1', 'zd2'].forEach((id, i) => offerFor(f, id, [['FLOOR'], ['SOUND']][i]));
    offerFor(f, 'zd3', ['LODGING']); offerFor(f, 'zd4', ['MUSICIAN']);
    t.eq(row(f, 'zd1', 's1').can, true, 'the door is free: the player works it');
    t.eq(row(f, 'zd2', 's1').can, false, 'sound is lined up already');
    t.ok(/sound/i.test(row(f, 'zd2', 's1').why), 'and it says so');
    s.shows.s1.crew.sound = null;
    t.eq(row(f, 'zd2', 's1').can, true, 'no sound person: the PA can come');
    t.eq(row(f, 'zd3', 's1').can, true, 'a touring band is on the bill: a floor helps');
    show.bill.slots.forEach(sl => { if (sl.role === 'TOURING') sl.role = 'LOCAL'; });
    t.eq(row(f, 'zd3', 's1').can, false, 'no touring band: nobody needs a floor');
    t.ok(/touring/i.test(row(f, 'zd3', 's1').why), 'and it says so');
    show.bill.slots[1].role = 'TOURING';
    t.eq(row(f, 'zd4', 's1').can, true, 'three bands: their band fits');
    const extra = { bandId: 'b14', role: 'LOCAL', minutes: 30, pay: 'FREE', fee: 0, askId: null, confirmed: true };
    show.bill.slots.push(extra);
    t.eq(row(f, 'zd4', 's1').can, false, 'four bands: the bill is full');
    t.ok(/four/i.test(row(f, 'zd4', 's1').why), 'and it says so');
    show.bill.slots.pop();
    show.crew.floor = 'p42';
    t.eq(row(f, 'zd1', 's1').can, false, 'someone else has the door');
    show.crew.floor = null;
    /* busy that night: on the crew of another live show the same day */
    s.shows.sX = JSON.parse(JSON.stringify(show)); s.shows.sX.id = 'sX'; s.shows.sX.crew = { sound: null, security: null, floor: 'zd1', lodging: null };
    t.eq(row(f, 'zd1', 's1').can, false, 'busy at another show that night');
    t.ok(/busy/i.test(row(f, 'zd1', 's1').why), 'and it says so');
    delete s.shows.sX;
    show.status = 'PLAYED';
    t.eq(row(f, 'zd1', 's1').can, false, 'a played show cannot be taken up');
    show.status = 'CONFIRMED';
    show.bill.locked = true;
    t.eq(row(f, 'zd4', 's1').can, false, 'a locked bill takes no more bands');
    t.ok(/lock/i.test(row(f, 'zd4', 's1').why), 'and it says so');
    show.bill.locked = false;
    t.eq(SB.People.offers(s, 'nope').every(o => o.can === false), true, 'an unknown show: nothing can');
  });

  H.section(t, 'take up the door: they sit it, you owe one', () => {
    const f = golden1(), s = f.state;
    offerFor(f, 'ze1', ['FLOOR']);
    const r = SB.People.takeUp(s, 'ze1', 's1');
    t.ok(r.ok !== false && r.kind === 'DOOR', 'done');
    t.eq(f.show.crew.floor, 'ze1', 'they are on the door');
    t.eq([s.people.ze1.offer.state, s.people.ze1.offer.showId, s.people.ze1.favors], ['TAKEN', 's1', -1], 'taken for that show, and the counter is -1');
    t.ok(r.text.indexOf('Fav' + 'ze1') >= 0 && /owe/.test(r.text), 'the game says who and what you owe: ' + r.text);
    t.eq(row(f, 'ze1', 's1').state, 'TAKEN', 'it is still on that show\'s list, taken');
    t.eq(row(f, 'ze1'), undefined, 'and gone from the open list');
    const again = SB.People.takeUp(s, 'ze1', 's1');
    t.eq(again.code, 'ALREADY', 'once');
    t.eq(SB.People.takeUp(s, 'p41', 's1').code, 'INVALID', 'no open offer: refused');
  });

  H.section(t, 'refusals: locked, busy, taken', () => {
    const f = golden1(), s = f.state;
    offerFor(f, 'zg1', ['FLOOR']); offerFor(f, 'zg2', ['SOUND']);
    f.show.status = 'PLAYED';
    t.eq(SB.People.takeUp(s, 'zg1', 's1').code, 'LOCKED', 'a played show is locked');
    f.show.status = 'CONFIRMED';
    s.shows.sX = JSON.parse(JSON.stringify(f.show)); s.shows.sX.id = 'sX'; s.shows.sX.crew = { sound: null, security: null, floor: 'zg1', lodging: null };
    t.eq(SB.People.takeUp(s, 'zg1', 's1').code, 'BUSY', 'busy that night');
    delete s.shows.sX;
    t.eq(SB.People.takeUp(s, 'zg2', 's1').code, 'TAKEN', 'sound is lined up already: that place is taken');
    t.eq([s.people.zg1.favors, s.people.zg2.favors, f.show.crew.floor, f.show.crew.sound], [0, 0, null, 'p41'], 'nothing changed');
  });

  H.section(t, 'take up sound: a friend\'s PA is free that night, and the rate comes back', () => {
    const f = golden1(), s = f.state;
    const base = SB.Night.figureAt(s, f.show, 100);
    offerFor(f, 'zh1', ['SOUND']);
    f.show.crew.sound = null;
    s.people.zh1.hid.skill = {};
    const noSound = SB.Night.figureAt(s, f.show, 100);
    t.eq(noSound.offTop, base.offTop - 60, 'baseline: with no sound person the hired $60 is not in the figure either');
    f.show.crew.sound = 'p41';
    const hired = SB.Night.figureAt(s, f.show, 100);
    f.show.crew.sound = null;
    const r = SB.People.takeUp(s, 'zh1', 's1');
    t.ok(r.ok !== false && r.kind === 'SOUND', 'done');
    t.eq(f.show.crew.sound, 'zh1', 'they run sound');
    const friend = SB.Night.figureAt(s, f.show, 100);
    t.eq(hired.offTop - friend.offTop, 60, 'it saves the $60 the hired person charges');
    t.eq(friend.offTop, base.offTop - 60, 'sound costs $0 at the settle');
    t.eq(s.people.zh1.hid.skill.SOUND, F.soundSkill, 'a friend with no skill of their own mixes at the friend level');
    t.eq(s.people.zh1.favors, -1, 'you owe one');
    SB.People.afterShow(s, f.show, { incidents: [] });
    t.eq(s.people.zh1.rate, 60, 'after the show they charge their rate again');
    t.eq(s.people.zh1.offer.state, 'DONE', 'and the offer is done');
  });

  H.section(t, 'take up a floor: a place to sleep and the meal covered, spending nothing', () => {
    const f = golden1(), s = f.state;
    offerFor(f, 'zi1', ['LODGING']);
    f.show.deal.meal = true; f.show.prep.food = null;
    const fund = s.money.fund + (s.money.bank || 0);
    const r = SB.People.takeUp(s, 'zi1', 's1');
    t.ok(r.ok !== false && r.kind === 'FLOOR', 'done');
    t.eq(f.show.crew.lodging, 'zi1', 'they put the touring band up');
    t.ok(typeof f.show.prep.food === 'number', 'the meal is covered');
    t.eq(s.money.fund + (s.money.bank || 0), fund, 'and nothing was spent');
    const tour = s.bands[f.show.bill.slots.filter(x => x.role === 'TOURING')[0].bandId].name;
    t.ok(r.text.indexOf(tour) >= 0 && !/[{}]|undefined/.test(r.text), 'the text names the touring band: ' + r.text);
    const f2 = golden1();
    offerFor(f2, 'zi2', ['LODGING']);
    f2.show.deal.meal = false;
    t.ok(SB.People.takeUp(f2.state, 'zi2', 's1').ok !== false && f2.show.prep.food === null, 'a deal with no meal: the food stays as it was');
  });

  H.section(t, 'take up their band: first on the bill, free, not an ask', () => {
    const f = golden1(), s = f.state;
    offerFor(f, 'zj1', ['MUSICIAN']);
    const bandsBefore = Object.keys(s.bands).length, asks = Object.keys(s.asks).length;
    const r = SB.People.takeUp(s, 'zj1', 's1');
    t.ok(r.ok !== false && r.kind === 'BAND' && r.bandId, 'done, and it names the band');
    const sl = f.show.bill.slots;
    t.eq(sl.length, 4, 'four on the bill');
    t.eq(sl[0].bandId, r.bandId, 'their band plays first');
    t.eq([sl[0].role, sl[0].pay, sl[0].fee, sl[0].confirmed], ['LOCAL', 'FREE', 0, true], 'a free local, confirmed');
    t.eq(Object.keys(s.bands).length, bandsBefore + 1, 'a person with no band gets a small local one');
    t.eq(s.bands[r.bandId].contactId, 'zj1', 'with them as the contact');
    t.ok(s.people.zj1.bands.indexOf(r.bandId) >= 0, 'and as a member');
    t.eq(Object.keys(s.asks).length, asks, 'no ask was made, so the yes rates do not move');
    t.eq(s.people.zj1.favors, -1, 'you owe one');
    t.ok(r.text.indexOf(s.bands[r.bandId].name) >= 0, 'the text names the band: ' + r.text);
    // a person with a band already: that band
    const f2 = golden1();
    offerFor(f2, 'zj2', ['MUSICIAN'], { bands: ['b14'] });
    f2.state.bands.b14.local = true; f2.state.bands.b14.contactId = 'zj2';
    const r2 = SB.People.takeUp(f2.state, 'zj2', 's1');
    t.eq(r2.bandId, 'b14', 'their own band, when they have one');
  });

  H.section(t, 'a cancelled show, or the job given to someone else, opens the offer again', () => {
    const f = golden1(), s = f.state;
    offerFor(f, 'zk1', ['FLOOR']); offerFor(f, 'zk2', ['SOUND']); offerFor(f, 'zk3', ['MUSICIAN']);
    f.show.crew.sound = null;
    SB.People.takeUp(s, 'zk1', 's1'); SB.People.takeUp(s, 'zk2', 's1'); SB.People.takeUp(s, 'zk3', 's1');
    t.eq([s.people.zk1.favors, s.people.zk2.favors, s.people.zk3.favors], [-1, -1, -1], 'three owed');
    SB.Shows.assignCrew(s, 's1', 'floor', 'p42');
    t.eq(row(f, 'zk1').state, 'OPEN', 'the door went to someone else: the offer is open again');
    t.eq(s.people.zk1.favors, 0, 'and the favour counter is back');
    SB.Shows.cancel(s, 's1', 'PLAYER');
    t.eq(row(f, 'zk2').state, 'OPEN', 'a cancelled show: sound is open again');
    t.eq(s.people.zk2.rate, 60, 'and their rate is theirs again');
    t.eq(row(f, 'zk3').state, 'OPEN', 'and so is their band');
    t.eq([s.people.zk2.favors, s.people.zk3.favors], [0, 0], 'the counters are back');
    t.eq(row(f, 'zk1', 's1').can, false, 'a cancelled show cannot take it up again');
  });

  H.section(t, 'after the show: the payback is due 10 to 24 days later', () => {
    const kinds = { DOOR: ['FLOOR', 'RIDE'], SOUND: ['SOUND', 'HELP'], BAND: ['MUSICIAN', 'HELP'] };
    Object.keys(kinds).forEach(k => {
      const days = new Set();
      for (let i = 0; i < 6; i++) {
        const f = golden1(), s = f.state, id = 'zm' + i;
        f.state.seed = 'pay-' + k + i;
        offerFor(f, id, [kinds[k][0]]);
        if (k === 'SOUND') f.show.crew.sound = null;
        SB.People.takeUp(s, id, 's1');
        SB.People.afterShow(s, f.show, { incidents: [] });
        const q = s.people[id].payback;
        t.eq([q.kind, q.state, s.people[id].offer.state], [kinds[k][1], 'DUE', 'DONE'], k + ' asks for ' + kinds[k][1]);
        t.ok(q.due >= f.show.day + F.payDays[0] && q.due <= f.show.day + F.payDays[1], 'due ' + (q.due - f.show.day) + ' days after the show');
        days.add(q.due - f.show.day);
      }
      t.ok(days.size > 1, k + ': the day varies from one game to the next');
    });
    const f = golden1(), s = f.state;
    offerFor(f, 'zn1', ['LODGING']);
    SB.People.takeUp(s, 'zn1', 's1'); SB.People.afterShow(s, f.show, { incidents: [] });
    t.eq(s.people.zn1.payback.kind, 'HELP', 'a floor with no band to name asks for help');
    const f2 = golden1();
    offerFor(f2, 'zn2', ['LODGING'], { bands: ['b14'] });
    f2.state.bands.b14.local = true; f2.state.bands.b14.contactId = 'zn2';
    SB.People.takeUp(f2.state, 'zn2', 's1'); SB.People.afterShow(f2.state, f2.show, { incidents: [] });
    t.eq([f2.state.people.zn2.payback.kind, f2.state.people.zn2.payback.bandId], ['SLOT', 'b14'], 'a floor with a band asks for a slot for it');
    const f3 = golden1(); offerFor(f3, 'zn3', ['FLOOR']);
    SB.People.afterShow(f3.state, f3.show, { incidents: [] });
    t.eq(f3.state.people.zn3.payback, undefined, 'an offer not taken up asks for nothing');
  });

  H.section(t, 'payback: due, yes spends the hours, no costs 4 trust', () => {
    const s = game('fav-pay'), day = s.clock.day;
    const pid = Object.keys(s.people).filter(k => s.people[k].rel != null && s.people[k].state === 'ACTIVE')[0];
    const p = s.people[pid];
    p.favors = -1;
    p.payback = { kind: 'HELP', due: day + 1, state: 'DUE', bandId: null };
    t.eq(SB.People.paybackDue(s, day).length, 0, 'not due yet');
    const due = SB.People.paybackDue(s, day + 1);
    t.eq(due.length, 1, 'due on its day');
    t.eq([due[0].personId, due[0].kind, due[0].hours], [pid, 'HELP', 3], 'with who, what and the hours');
    p.payback.due = day;
    const can = SB.People.paybackCan(s, pid);
    t.eq([can.ok, can.hours], [true, 3], 'there is time tonight');
    const left = SB.Week.tonight(s).left, rel = p.rel;
    const r = SB.People.payback(s, pid, true);
    t.ok(r.ok !== false && r.text.length > 10, 'yes: done, with words');
    t.eq(SB.Week.tonight(s).left, Math.max(0, left - 3), 'three hours come off tonight');
    t.eq([p.payback.state, p.favors], ['PAID', 0], 'paid, and the counter is cleared');
    t.eq(p.rel, rel + F.yesTrust, 'they think better of you');
    t.eq(SB.People.paybackDue(s, day).length, 0, 'and it is not asked again');
    t.eq(SB.People.payback(s, pid, true).code, 'INVALID', 'once');

    const s2 = game('fav-pay-no'), p2 = s2.people[Object.keys(s2.people).filter(k => s2.people[k].rel != null && s2.people[k].state === 'ACTIVE')[0]];
    p2.favors = -1; p2.rel = 50;
    p2.payback = { kind: 'RIDE', due: s2.clock.day, state: 'DUE', bandId: null };
    const left2 = SB.Week.tonight(s2).left;
    const rn = SB.People.payback(s2, p2.id, false);
    t.ok(rn.ok !== false && rn.text.length > 10, 'no: done, with words');
    t.eq(p2.rel, 50 + F.noTrust, 'it costs 4 trust and nothing else');
    t.eq(F.noTrust, -4, 'the user\'s "a little"');
    t.eq([p2.payback.state, p2.favors, SB.Week.tonight(s2).left], ['REFUSED', 0, left2], 'refused, the counter cleared, no hours spent');

    const s3 = game('fav-pay-time'), p3 = s3.people[Object.keys(s3.people).filter(k => s3.people[k].rel != null && s3.people[k].state === 'ACTIVE')[0]];
    p3.payback = { kind: 'HELP', due: s3.clock.day, state: 'DUE', bandId: null }; p3.favors = -1;
    SB.Week.spend(s3, SB.Week.tonight(s3).left);
    const c3 = SB.People.paybackCan(s3, p3.id);
    t.eq(c3.ok, false, 'no hours left tonight: it says so');
    t.ok(c3.why.length > 0, 'in words: ' + c3.why);
    const r3 = SB.People.payback(s3, p3.id, true);
    t.eq([r3.ok, r3.code, p3.payback.state], [false, 'NO_TIME', 'DUE'], 'yes is refused and it stays due');
  });

  H.section(t, 'a slot for their band waits for a show with room', () => {
    const s = game('fav-slot'), day = s.clock.day;
    const locals = Object.keys(s.bands).filter(k => s.bands[k].local && s.bands[k].hid && !s.bands[k].isPlayer);
    const pid = Object.keys(s.people).filter(k => s.people[k].rel != null && s.people[k].state === 'ACTIVE')[0], p = s.people[pid];
    const bandId = locals[0];
    p.favors = -1;
    p.payback = { kind: 'SLOT', due: day, state: 'DUE', bandId: bandId };
    t.eq(SB.People.paybackDue(s, day).length, 0, 'no show of yours: it waits');
    t.eq(SB.People.paybackCan(s, pid).ok, false, 'and cannot be taken up yet');
    const soon = SB.Shows.create(s, { own: true, day: day + 3 });
    t.eq(SB.People.paybackDue(s, day).length, 0, 'a show only three days out: still waits');
    const r = SB.Shows.create(s, { own: true, day: day + 12 });
    let freeDay = null;
    for (let d = day + 8; d < day + 40 && freeDay === null; d++) if (SB.Bands.isFree(s, bandId, d)) freeDay = d;
    s.shows[r.showId].day = freeDay;
    const due = SB.People.paybackDue(s, day);
    t.eq(due.length, 1, 'a show five or more days out with room: it is asked');
    t.eq([due[0].kind, due[0].bandId, due[0].band], ['SLOT', bandId, s.bands[bandId].name], 'for that band, by name');
    const rel = p.rel;
    const y = SB.People.payback(s, pid, true);
    t.ok(y.ok !== false, 'yes: done');
    const sl = s.shows[r.showId].bill.slots.filter(x => x.bandId === bandId)[0];
    t.ok(sl && sl.confirmed && sl.role === 'LOCAL' && sl.pay === 'SHARE', 'on the bill, confirmed, paid a cut of the door');
    t.eq([p.payback.state, p.favors, p.rel], ['PAID', 0, rel + F.yesTrust], 'paid, cleared, trust up');
    // a full bill keeps it waiting
    const s2 = game('fav-slot2'), p2 = s2.people[Object.keys(s2.people).filter(k => s2.people[k].rel != null && s2.people[k].state === 'ACTIVE')[0]];
    const loc2 = Object.keys(s2.bands).filter(k => s2.bands[k].local && s2.bands[k].hid && !s2.bands[k].isPlayer);
    const r2 = SB.Shows.create(s2, { own: true, day: s2.clock.day + 14 });
    loc2.slice(1, 5).forEach(id => SB.Shows.addBand(s2, r2.showId, id, { role: 'LOCAL', pay: 'FREE', fee: 0 }));
    p2.payback = { kind: 'SLOT', due: s2.clock.day, state: 'DUE', bandId: loc2[0] };
    t.eq(SB.People.paybackDue(s2, s2.clock.day).length, 0, 'four bands already: it waits');
  });

  H.section(t, 'an ask nobody answers lapses quietly', () => {
    const s = game('fav-lapse'), day = s.clock.day, id = Object.keys(s.people).filter(k => s.people[k].rel != null)[0], p = s.people[id];
    p.favors = -1; p.rel = 50;
    p.payback = { kind: 'RIDE', due: day, state: 'DUE', bandId: null };
    t.eq(SB.People.paybackDue(s, day + F.lapseDays).length, 1, 'still there on the last day');
    t.eq(SB.People.paybackDue(s, day + F.lapseDays + 1).length, 0, 'gone after ' + F.lapseDays + ' days');
    t.eq([p.payback.state, p.favors, p.rel], ['LAPSED', 0, 50], 'lapsed at no cost');
  });

  H.section(t, 'old people with no offer or payback read fine', () => {
    const f = golden1(), s = f.state;
    t.eq(SB.People.offers(s, 's1').length, 0, 'nobody has offered');
    t.eq(SB.People.paybackDue(s, f.day + 100).length, 0, 'nobody asks');
    const c = SB.People.card(s, 'p41');
    t.eq([c.offer, c.payback], [null, null], 'the card carries nulls');
    t.ok(SB.People.weekly(s) !== undefined, 'the weekly pass runs');
    offerFor(f, 'q1', ['FLOOR']);
    t.eq(SB.People.card(s, 'q1').offer.kind, 'DOOR', 'the card carries the offer');
    const old = JSON.parse(JSON.stringify(s));
    delete old.people.q1.offer;
    t.eq(SB.People.offers(old).length, 0, 'a person saved before offers existed has none');
  });
};
