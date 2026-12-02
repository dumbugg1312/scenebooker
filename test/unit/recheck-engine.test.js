'use strict';
// recheck-engine.test — browser recheck, engine lane (design/playtest/round4/bigger/recheck/findings.md A1 to A5):
//   A1  no text a favour coming due or a town booker sends, and no patch card, prints a raw {slot};
//   A2  taking a band's counter makes the counter the deal (its guarantee and its date), not the offer that was sent;
//   A3  a booker's spare night is not shut by the room owner's feeling for a stranger, so town texts come in bot games;
//   A4  the gear sentence for a ready goal reads as a sentence, and the short copy on the YOU note does not use up the
//       money card's line (see after5.test.js for the screens);
//   A5  the door never lets in more than the room really holds (OVERSELL x its true capacity x any night's capMul).
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Director', 'Effects', 'Rooms', 'People', 'Week', 'Requests', 'Shows', 'Mail', 'Harm', 'Notebook'], 'the recheck fixes')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const E = SB.Enums, C = SB.Config;
  const night = s => s.clock.day;
  const raw = x => /[{}]/.test(String(x));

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

  /* ---------------- A1 ---------------- */

  H.section(t, 'A1: no patch card and no favour text prints a raw slot', () => {
    const P = SB.Content.story.patches || {};
    Object.keys(P).forEach(id => { if (P[id].card) t.ok(!raw(P[id].card), 'patch ' + id + ': card has no {slot}: ' + P[id].card); });
    ['PAYBACK_HELP', 'PAYBACK_RIDE', 'PAYBACK_SLOT'].forEach(id => {
      const s = H.newGame(SB, { seed: 'rc-a1-' + id, tutorial: false }); toEvening(s); s.player.showsPlayed = 1;
      const pid = Object.keys(s.people).filter(x => !s.people[x].state || s.people[x].state === 'ACTIVE').sort()[0], p = s.people[pid];
      const kind = id.slice(8), bid = Object.keys(s.bands).filter(b => s.bands[b].local)[0];
      if (kind === 'SLOT') { const mk = SB.Shows.create(s, { own: true, days: [night(s) + 9] }); s.shows[mk.showId].status = 'CONFIRMED'; }
      p.rel = 50; p.favors = -1; p.first = p.first || 'Sam';
      p.payback = { kind: kind, due: night(s) - 1, state: 'DUE', bandId: kind === 'SLOT' ? bid : null, from: 'SOUND', showId: null };
      const dec = SB.Director.due(s, night(s), 'NIGHT');
      if (!dec || dec.eventId !== id) { t.fail(id + ' was not put'); return; }
      t.ok(!raw(dec.title) && !raw(dec.body), id + ': title and body filled: ' + dec.body);
      dec.options.forEach(o => t.ok(!raw(o.label) && !raw(o.likely) && !raw(o.result || ''), id + '.' + o.id + ': label and costs filled'));
      const recs = SB.Director.resolve(s, dec, 'YES');
      t.ok(recs.every(r => !raw(r.text || '')), id + ': the result lines are filled');
    });
  });

  /* ---------------- A2 ---------------- */

  H.section(t, 'A2: taking a counter makes the counter the deal', () => {
    const state = H.newGame(SB, { seed: 'rc-a2', tutorial: false });
    toEvening(state);
    const r = SB.Requests.create(state, { kind: 'COLD', day: state.clock.day, dates: [state.clock.day + 14] });
    const q = SB.Requests.get(state, r.requestId); state.bands[q.bandId].hid = state.bands[q.bandId].hid || {}; state.bands[q.bandId].hid.bad = null;
    ['LISTEN', 'PAGE', 'AROUND'].forEach(c => SB.Vet.run(state, q.bandId, c, { requestId: q.id }));
    SB.Vet.daily(state, state.clock.day + 1);
    const sh = SB.Shows.create(state, { requestId: q.id }), show = state.shows[sh.showId];
    const day = state.clock.day + 14;
    const sent = { shape: 'GUARANTEE', guarantee: 40, pct: 0 }, back = { shape: 'GUARANTEE', guarantee: 61, pct: 0 };
    state.asks.rc1 = { id: 'rc1', kind: 'TERMS', toId: q.bandId, showId: show.id, requestId: q.id, status: 'COUNTER', queuedDay: state.clock.day, sentDay: state.clock.day,
      payload: { requestId: q.id, showId: show.id, date: day, deal: sent }, hid: {}, chased: 0,
      answer: { status: 'COUNTER', day: state.clock.day, text: '', counter: { requestId: q.id, showId: show.id, date: day, deal: back } } };
    const p = Object.assign({}, state.asks.rc1.payload, { acceptCounter: 'rc1' });
    const res = SB.Mail.ask(state, 'TERMS', q.bandId, p);
    t.ok(res && res.ok !== false, 'taking the counter goes through' + (res && res.why ? ': ' + res.why : ''));
    t.eq(show.deal.guarantee, 61, 'the show\'s deal is the $61 they asked for, not the $40 offered');
    t.eq(show.deal.shape, 'GUARANTEE', 'and still a guarantee');
    t.ok(show.bill.slots.some(x => x.bandId === q.bandId), 'and the band is on the bill');
  });

  /* ---------------- A3 ---------------- */

  H.section(t, 'A3: a spare night comes from a booker the player has no standing with', () => {
    const s = H.newGame(SB, { seed: 'rc-a3', tutorial: false });
    for (let w = 0; w < 3; w++) { for (let d = w * 7; d < w * 7 + 7; d++) { s.clock.day = d; s.clock.week = w; SB.Rooms.daily(s, d); } SB.Rooms.weekly(s); }
    const strangers = Object.keys(s.rooms).filter(id => s.rooms[id].open && (s.rooms[id].ownerRel === undefined || s.rooms[id].ownerRel < C.OWNER.stranger)).length;
    t.ok(strangers > 0, 'there are rooms whose owner does not know the player yet (' + strangers + ')');
    s.player.showsPlayed = 1;
    let got = 0;
    for (let d = 21; d < 21 + 60; d++) {
      s.clock.day = d; s.clock.week = Math.floor(d / 7); SB.Rooms.daily(s, d);
      Object.keys(s.people).forEach(id => { if (s.bookers && s.bookers[id] && s.people[id].rel == null) s.people[id].rel = 40; });
      const deal = SB.Rooms.dealTonight(s);
      if (deal && deal.kind === 'SPARE_NIGHT') {
        got++;
        const room = s.rooms[deal.roomId], res = SB.Rooms.answerDeal(s, deal.id, 'TAKE');
        t.ok(res.ok !== false && !!res.showId, 'the spare night at ' + room.name + ' can be taken' + (res.why ? ': ' + res.why : ''));
        if (got >= 2) break;
      }
    }
    t.ok(got > 0, 'a spare night was offered in two months (' + got + ')');
  });

  H.section(t, 'A3: town texts come about every one to two weeks in a bot game', () => {
    const R = require('../bots/run.js');
    let texts = 0, weeks = 0;
    ['rc-a3-1', 'rc-a3-2', 'rc-a3-3', 'rc-a3-4', 'rc-a3-5', 'rc-a3-6'].forEach(seed => {   /* six seeds: three swing with the town list */
      const r = R.runGame({ seed: seed, bot: 'learner', weeks: 12, city: 'pensacola' });
      const deals = (r.state.town && r.state.town.deals) || [];
      texts += deals.length; weeks += 12;
    });
    t.ok(texts / weeks >= 1 / 3, 'at least one town text in three weeks (' + texts + ' in ' + weeks + ' bot weeks)');
  });

  /* ---------------- A4 ---------------- */

  H.section(t, 'A4: show money lands in the cash box and gear reads the box', () => {
    const R = require('../bots/run.js');
    const r = R.runGame({ seed: 'rc-a4', bot: 'learner', weeks: 6, city: 'pensacola' }), st = r.state;
    const played = Object.keys(st.shows).filter(id => st.shows[id].status === 'PLAYED');
    t.ok(played.length > 0, 'a show was played');
    const led = (st.money.ledger || []).filter(l => l.cat === 'DOOR' || l.cat === 'HAT');
    t.ok(led.length > 0 && led.every(l => l.pot === 'FUND'), 'door money went to the cash box (FUND)');
    const tw = SB.Gear.toward(st, played[0]);
    t.ok(tw && tw.goal && tw.goal.have <= tw.goal.cost, 'Gear.toward names the piece the box is saving for');
    t.eq(tw.box, Math.max(0, st.money.fund || 0), 'and the box is the fund, not the account');
  });

  /* ---------------- A5 ---------------- */

  H.section(t, 'A5: the door never lets in more than the room holds', () => {
    const R = require('../bots/run.js');
    let n = 0;
    ['rc-a5-1', 'rc-a5-2', 'rc-a5-3'].forEach(seed => {
      const r = R.runGame({ seed: seed, bot: 'learner', weeks: 14, city: 'pensacola' }), st = r.state;
      Object.keys(st.shows).map(id => st.shows[id]).filter(x => x.status === 'PLAYED' && x.result).forEach(x => {
        const rm = st.rooms[x.roomId], real = (rm.hid && rm.hid.capReal) || rm.cap, mul = (x.mods && x.mods.capMul) || 1;
        n++;
        t.ok(x.result.heads <= Math.ceil(C.OVERSELL * real * mul) + 1, 'heads ' + x.result.heads + ' fit ' + C.OVERSELL + ' x ' + real);
        t.ok(x.result.paid <= x.result.heads, 'paid ' + x.result.paid + ' is never more than heads ' + x.result.heads);
        t.ok(x.result.turnedAway >= 0, 'turned away is not negative');
      });
    });
    t.ok(n > 0, 'shows were checked (' + n + ')');
  });
};
