'use strict';
// strip4.test — the NEXT strip and the morning mail, round 4 (lane w2-strip: Q8, G15, G2, G9, G30), through SB.UI.story and SB.NightClock under
// the DOM stub the way nightclock.test and story.test load the interface:
//   * the clock is not on an evening: the line names the day, the way to the show and the button to press (no game: the old line stays);
//   * a night with nothing due says so, with the show and the two choices on the clock (the skip left out when none is offered);
//   * a band that answered no is never the band to ask next; "Everybody said yes" only when every drafted band is on the bill;
//   * a request with a PASS waiting is not named;
//   * the morning sheet for a request that closed unopened says what it was; the recap never prints "nothing".
const H = require('../helpers.js');
const load = require('../load.js');

module.exports = function (t) {
  const NEED = ['Game', 'Week', 'Shows', 'Jobs', 'Mail', 'Bands', 'Rooms'];
  if (!H.needs(t, NEED, 'the strip')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  try { load.run('js/ui/components.js'); load.run('js/ui/story.js'); load.run('js/ui/nightclock.js'); } catch (e) { t.fail('the interface files load in Node: ' + e.message); return; }
  const S = SB.UI.story, NC = SB.NightClock;

  function toEvening(g) {
    for (let k = 0; k < 80; k++) {
      const st = g.clock.stop;
      if (st && st.kind === 'EVENING') return st;
      const r = SB.Week.step(g);
      if (r.stop && r.stop.kind === 'DECISION') SB.Week.decide(g, r.stop.decision.id, r.stop.decision.options.filter(o => o.enabled !== false)[0].id);
    }
    return null;
  }
  const text = g => S.reminder(g).list[0].text;
  /* an open evening with no request waiting, no mail and a show of the player's own `ahead` nights off, with `bands` slots on the bill */
  function evening(seed, ahead, onBill, drafted) {
    const g = H.newGame(SB, { seed, tutorial: false });
    toEvening(g);
    Object.keys(g.requests || {}).forEach(k => { g.requests[k].status = 'PASSED'; });
    g.mail.messages.forEach(m => { m.needs = false; m.read = true; });
    const room = Object.keys(g.rooms)[0], ids = Object.keys(g.bands).filter(id => g.bands[id].local).slice(0, drafted);
    g.shows.s1 = { id: 's1', status: 'CONFIRMED', by: 'player', day: g.clock.day + ahead, roomId: room, zoneId: g.rooms[room].zoneId, jobs: [], promo: {},
                   bill: { slots: ids.slice(0, onBill).map((id, i) => ({ bandId: id, role: i ? 'OPEN' : 'HEADLINE', confirmed: true })), draft: ids, locked: false } };
    return { g, ids, show: g.shows.s1 };
  }
  const putAsk = (g, id, bandId, status, day) => { g.asks[id] = { id, kind: 'BAND_PLAY', toId: bandId, showId: 's1', status, payload: {}, queuedDay: day, sentDay: day, answer: status === 'NO' ? { status: 'NO', day: day + 1, text: '', why: null } : null }; };

  H.section(t, 'the clock is not on an evening: the day, the way to the show, the button', () => {
    t.ok(/Tomorrow opens soon/.test(S.closedLine(null, null).t), 'with no game it keeps the old line');
    const m = evening('strip4-called', 3, 2, 2), tn = SB.Week.tonight(m.g);
    t.ok(tn.open && !tn.called, 'the evening is open to begin with');
    SB.Week.endNight(m.g);
    const tn2 = SB.Week.tonight(m.g), dow = SB.time.fmt(m.g.clock.day, 'dow'), showDow = SB.time.fmt(m.show.day, 'dow');
    t.ok(!tn2.open && tn2.called, 'once the night is called the evening is shut');
    const a = S.closedLine(tn2, m.g);
    t.ok(a.t.indexOf('It\'s ' + dow + ' night and the night is playing out.') === 0, 'a called night says the day and that it plays out ("' + a.t + '")');
    t.ok(a.t.indexOf('Your show is ' + showDow + ', in 3 nights.') > 0, 'and names the show and how far off it is');
    t.ok(!/Tomorrow opens soon/.test(a.t), 'never the old line');
    SB.UI.lamp = { label: () => ({ key: 'resume', text: 'play on' }) };
    const b = S.closedLine(tn2, m.g);
    t.ok(/Press PLAY ON on the clock to get to the evening\./.test(b.t) && /Your show is/.test(b.t), 'with the days stopped it says to press PLAY ON ("' + b.t + '")');
    SB.UI.lamp = { label: () => ({ key: 'pause', text: 'pause' }) };
    t.ok(/playing out/.test(S.closedLine(tn2, m.g).t), 'with the days running it says they are');
    delete m.g.shows.s1;
    SB.UI.lamp = { label: () => ({ key: 'resume', text: 'play on' }) };
    t.ok(/Press PLAY ON/.test(S.closedLine(tn2, m.g).t) && /Nothing is booked yet\./.test(S.closedLine(tn2, m.g).t), 'with no show booked it says nothing is booked yet');
    m.g.shows.s1 = m.show; m.show.day = m.g.clock.day + 1;
    t.ok(/Your show is tomorrow, /.test(S.closedLine(tn2, m.g).t), 'a show the next night is "tomorrow"');
    m.show.day = m.g.clock.day;
    t.ok(/Your show is tonight\./.test(S.closedLine(tn2, m.g).t), 'and one tonight is "tonight"');
    delete SB.UI.lamp;
  });

  H.section(t, 'a night with nothing due', () => {
    const m = evening('strip4-quiet', 3, 2, 2), showDow = SB.time.fmt(m.show.day, 'dow');
    const q1 = S.quietNight(m.g, m.g.clock.day, m.show.day);
    t.ok(/^Nothing else tonight\. Your show is /.test(q1) && q1.indexOf(showDow) >= 0 && /3 nights/.test(q1), 'a night with nothing due names the weekday and "3 nights" (' + q1 + ')');
    t.ok(/Call it a night, or skip ahead: both are on the clock\./.test(q1) === !!SB.Week.skipPlan(m.g), 'and offers the skip only when the clock has one (' + q1 + ')');
    t.ok(!/skip/.test(S.quietNight(m.g, m.g.clock.day, null)) || !!SB.Week.skipPlan(m.g), 'no skip in the sentence when none is offered');
    t.ok(/^Nothing else tonight\. Call it a night/.test(S.quietNight(m.g, m.g.clock.day, null)), 'with no show booked the show sentence is left out');
    SB.Week.spend(m.g, SB.Week.tonight(m.g).left + 5);
    const tx = text(m.g);
    t.ok(!/nothing\b/i.test(tx.replace(/Nothing else tonight/, '')), 'the strip with no hours left does not print "nothing" beyond "Nothing else tonight" (' + tx + ')');
    // every ask out: waiting on the bands
    const w = evening('strip4-wait', 3, 1, 3);
    putAsk(w.g, 'a1', w.ids[1], 'SENT', w.g.clock.day);
    putAsk(w.g, 'a2', w.ids[2], 'SENT', w.g.clock.day);
    const wt = text(w.g), n1 = w.g.bands[w.ids[1]].name;
    t.ok(/^Waiting on /.test(wt) && wt.indexOf(n1) >= 0 && /3 nights/.test(wt) && /call a band from its row in the notebook, or call it a night/.test(wt), 'waiting on the bands names them, the show and the choices (' + wt + ')');
    t.ok(/\{|\}/.test(wt) === false, 'no slot is left in the line');
  });

  H.section(t, 'a band that said no is never the band to ask next', () => {
    const m = evening('strip4-no', 3, 2, 3), no = m.ids[2], name = m.g.bands[no].name;
    putAsk(m.g, 'n1', no, 'NO', m.g.clock.day - 1);
    const tx = text(m.g);
    t.ok(!/ask /i.test(tx) || tx.indexOf('ask ' + name) < 0, 'never "ask ' + name + '" (' + tx + ')');
    t.ok(/^2 bands said yes for your/.test(tx), 'three drafted, two on the bill, one no: the flyer line counts the yeses (' + tx + ')');
    t.ok(tx.indexOf(name + ' said no') >= 0, 'and says who said no');
    // a silence that ran out is the same
    m.g.asks.n1.status = 'SILENT';
    t.ok(/^2 bands said yes/.test(text(m.g)) && text(m.g).indexOf('ask ' + name) < 0, 'a band that never wrote back is not asked either');
    // only one band on the bill, the other said no
    const one = evening('strip4-no1', 3, 1, 3);
    putAsk(one.g, 'n1', one.ids[1], 'NO', one.g.clock.day - 1);
    putAsk(one.g, 'n2', one.ids[2], 'NO', one.g.clock.day - 1);
    const o = text(one.g);
    t.ok(/said no\. Ask another band on the show page/.test(o) && o.indexOf('ask ' + one.g.bands[one.ids[1]].name) < 0, 'with too few left it says they said no and points at the show page (' + o + ')');
  });

  H.section(t, 'Everybody said yes only when every drafted band is on the bill', () => {
    const all = evening('strip4-all', 3, 3, 3);
    t.ok(/^Everybody said yes for your/.test(text(all.g)), 'all drafted bands on the bill: "Everybody said yes"');
    const some = evening('strip4-some', 3, 2, 3);
    // the third band is drafted but nobody asked: a touring-like band is not asked by the strip, so the line still counts
    some.g.bands[some.ids[2]].local = false;
    t.ok(/^2 bands said yes for your/.test(text(some.g)) && /ask one more band first/.test(text(some.g)), 'one drafted band is off the bill: "2 bands said yes ... ask one more band first" (' + text(some.g) + ')');
  });

  H.section(t, 'a request with a PASS waiting is not named', () => {
    const g = H.newGame(SB, { seed: 'strip4-pass', tutorial: false });
    toEvening(g);
    const q = Object.keys(g.requests).map(k => g.requests[k]).filter(x => x.bandId && x.status === 'NEW')[0];
    if (!q) { t.note('no request to pass on'); return; }
    const name = g.bands[q.bandId].name;
    if (g.bands[q.bandId].vet) g.bands[q.bandId].vet.known = false; else g.bands[q.bandId].vet = { known: false };
    const before = text(g);
    g.mail.out.push({ id: 'mo1', kind: 'REPLY', action: 'PASS', requestId: q.id, askId: null, args: {}, queuedDay: g.clock.day });
    const after = text(g);
    t.ok(after.indexOf(name) < 0 || before.indexOf(name) < 0, 'the band is not named once its PASS is waiting (' + after + ')');
    t.ok(!/look into them before you answer/.test(after) || before !== after, 'and the line is not the "look into them" line any more');
  });

  H.section(t, 'the morning sheet for a request that closed', () => {
    const g = H.newGame(SB, { seed: 'strip4-gone', tutorial: false });
    toEvening(g);
    const q = Object.keys(g.requests).map(k => g.requests[k]).filter(x => x.bandId)[0];
    if (!q || !NC || !NC.sheets) { t.fail('no request or no sheets()'); return; }
    const who = g.bands[q.bandId].name, sn = { day: g.clock.day - 1, shows: {}, reads: {} };
    q.status = 'LAPSED'; q.closedDay = g.clock.day;
    const msgs = g.mail.messages.filter(m => m.refs && m.refs.requestId === q.id);
    t.ok(msgs.length > 0, 'the request has a message');
    msgs.forEach(m => { m.read = false; });
    const unseen = NC.sheets(g, sn).filter(x => x.k === 'note').map(x => x.t);
    t.ok(unseen.some(x => x.indexOf(who + ' wrote you about a show and the message sat unopened. They booked somewhere else.') >= 0), 'an unopened message says what it was (' + JSON.stringify(unseen) + ')');
    msgs[0].read = true;
    const seen = NC.sheets(g, sn).filter(x => x.k === 'note').map(x => x.t);
    t.ok(seen.some(x => x.indexOf('The request from ' + who + ' is gone.') >= 0), 'an opened one keeps the old line');
    t.ok(!/nothing/i.test(SB.Content.ui.nightclock.recapNothing), 'the safety-net recap line never prints "nothing"');
  });
};
