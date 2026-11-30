'use strict';
// nextstart.test — bigger moves B5 (design/playtest/round4/bigger/build-calls.md): after a show, the next one can start
// about two weeks out. The user: show 2 "about two weeks after show 1". Rooms.afterShow leaves state.town.next; the
// ratings' last card and the notebook's empty shows page read it with SB.Rooms.nextStarts and book it with
// SB.Rooms.takeNext. On the golden show (test/fixtures/golden.js).
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Rooms', 'Shows', 'Night', 'Requests'], 'the next start')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const TFS = [3, 4, 5];

  /* the golden show on its night; `first` makes it the player's first show */
  function played(first, before) {
    const f = golden.build(SB, { notebook: true });
    f.state.clock.day = f.day;
    f.state.ids.q = 1;                                    // the fixture's own request is q1; its id counter does not say so
    if (first) f.state.player.showsPlayed = 0;
    if (before) before(f);
    SB.Night.auto(f.state, 's1', { settle: 'FAIR' });
    return f;
  }

  H.section(t, 'after the first show', () => {
    const f = played(true), state = f.state;
    t.eq(f.show.status, 'PLAYED', 'the golden show is played');
    const n = state.town.next;
    t.ok(!!n && n.showId === 's1' && n.roomId === 'r21', 'state.town.next names the show and its room');
    const ns = SB.Rooms.nextStarts(state, 's1');
    t.ok(!!ns.night, 'the room has a night for the player');
    if (ns.night) {
      const gap = ns.night.day - f.day;
      t.ok(gap >= 12 && gap <= 16, 'it is 12 to 16 days after the show (' + gap + ')');
      t.ok(TFS.indexOf(SB.time.dow(ns.night.day)) >= 0, 'on a Thursday, Friday or Saturday (' + SB.time.fmt(ns.night.day, 'dow') + ')');
      t.eq(ns.night.roomId, 'r21', 'at the room just played');
      t.eq(ns.night.room, state.rooms.r21.name, 'with the room\'s name');
    }
    t.ok(!!ns.band, 'a band wrote');
    if (ns.band) {
      const q = state.requests[ns.band.requestId], gap = ns.band.day - f.day;
      t.ok(!!q && q.status === 'NEW', 'its request is open');
      t.ok(gap >= 10 && gap <= 18, 'for a night 10 to 18 days after the show (' + gap + ')');
      t.eq(ns.band.band, state.bands[ns.band.bandId].name, 'the band is named');
      t.ok(!!q.messageId, 'and its message is on the phone');
    }
    t.eq(JSON.stringify(SB.Rooms.nextStarts(state, 's-other')), JSON.stringify({ night: null, band: null }), 'another show has no next start');
    /* TAKE THAT NIGHT */
    const before = Object.keys(state.shows).length;
    const res = SB.Rooms.takeNext(state, 's1');
    t.ok(res.ok && !!res.showId, 'takeNext books it');
    if (!res.ok) return;
    const show = state.shows[res.showId];
    t.eq(Object.keys(state.shows).length, before + 1, 'one show was made');
    t.eq(show.roomId, 'r21', 'at that room');
    t.eq(show.day, ns.night.day, 'on that night');
    t.ok(res.booked === true && show.status === 'CONFIRMED' && res.needs.length === 0, 'a yes is a yes: booked on the spot, nothing to confirm');
    const c = state.rooms.r21.calendar[show.day];
    t.ok(c && c.holds[0].by === 'player' && c.holds[0].showId === show.id && c.holds[0].state === 'CONFIRMED', 'the night is the player\'s on the calendar');
    t.ok(Array.isArray(res.records) && typeof res.text === 'string', 'it gives back records and a sentence');
    const again = SB.Rooms.takeNext(state, 's1');
    t.ok(again.ok === false && again.code === 'ALREADY', 'a second press is refused ALREADY');
    t.eq(Object.keys(state.shows).length, before + 1, 'and makes nothing');
    t.eq(SB.Rooms.nextStarts(state, 's1').night, null, 'the night is no longer offered');
    t.ok(!!SB.Rooms.nextStarts(state, 's1').band, 'the band\'s message still is');
  });

  H.section(t, 'a band that already wrote for that window is the one', () => {
    let qid = null;
    const f = played(true, fx => {
      const res = SB.Requests.create(fx.state, { kind: 'COLD', template: 'CAREFUL', dates: [fx.day + 13] });
      qid = res.requestId;
      fx.state.director.walkRequest = qid;
    });
    const count = Object.keys(f.state.requests).length;
    t.eq(f.state.town.next.requestId, qid, 'the request that came during the walkthrough is reused');
    t.eq(count, 2, 'and no second band is made to write');
    t.eq(SB.Rooms.nextStarts(f.state, 's1').band.day, f.day + 13, 'its night is the one shown');
    /* once it is no longer open it is not shown */
    f.state.requests[qid].status = 'PASSED';
    t.eq(SB.Rooms.nextStarts(f.state, 's1').band, null, 'a request that is closed is not offered');
  });

  H.section(t, 'after a later show', () => {
    const f = played(false), state = f.state;
    const ns = SB.Rooms.nextStarts(state, 's1');
    t.ok(!!ns.night && ns.night.day - f.day >= 12 && ns.night.day - f.day <= 16, 'the room still offers its night two weeks out');
    t.eq(ns.band, null, 'with no open request nobody is made to write');
    t.eq(Object.keys(state.requests).length, 1, 'no request was added');
    const g = played(false, fx => { SB.Requests.create(fx.state, { kind: 'COLD', dates: [fx.day + 30] }); });
    const nb = SB.Rooms.nextStarts(g.state, 's1').band;
    t.ok(!!nb && nb.day === g.day + 30, 'the newest open request with a night ahead is the band row');
  });

  H.section(t, 'when the window is taken, or the room would not have you back', () => {
    /* every Thursday to Saturday 12 to 16 days on is somebody else's: the nearest free one up to 21 days after */
    const f = played(false, fx => {
      for (let d = fx.day + 12; d <= fx.day + 16; d++) fx.state.rooms.r21.calendar[d] = { state: 'CONFIRMED', holds: [{ by: 'p70', state: 'CONFIRMED', since: 0, expires: null, showId: null }] };
    });
    const ns = SB.Rooms.nextStarts(f.state, 's1');
    t.ok(!!ns.night, 'a night is still found');
    if (ns.night) {
      const gap = ns.night.day - f.day;
      t.ok((gap >= 6 && gap < 12) || (gap > 16 && gap <= 21), 'outside the window but inside three weeks (' + gap + ')');
      t.ok(TFS.indexOf(SB.time.dow(ns.night.day)) >= 0, 'still a Thursday, Friday or Saturday');
    }
    /* a room whose owner would not hold a night for the player offers none */
    const g = played(false, fx => { fx.state.rooms.r21.ownerRel = 0; });
    t.eq(g.state.town.next.day, null, 'no night when the room would not have the player back');
    t.eq(SB.Rooms.nextStarts(g.state, 's1').night, null, 'nextStarts gives no night');
    const res = SB.Rooms.takeNext(g.state, 's1');
    t.ok(res.ok === false && res.code === 'INVALID', 'and takeNext is refused');
    /* somebody takes the night after the card was shown */
    const h = played(false), day = h.state.town.next.day;
    h.state.rooms.r21.calendar[day] = { state: 'CONFIRMED', holds: [{ by: 'p70', state: 'CONFIRMED', since: 0, expires: null, showId: null }] };
    t.eq(SB.Rooms.nextStarts(h.state, 's1').night, null, 'a night that has gone is not offered');
    const r2 = SB.Rooms.takeNext(h.state, 's1');
    t.ok(r2.ok === false && r2.code === 'TAKEN', 'and taking it is refused TAKEN');
  });

  H.section(t, 'an old save', () => {
    const f = golden.build(SB, { notebook: true });
    t.eq(JSON.stringify(SB.Rooms.nextStarts(f.state, 's1')), JSON.stringify({ night: null, band: null }), 'a save with no state.town.next reads as nothing to start');
    t.eq(SB.Rooms.takeNext(f.state, 's1').code, 'INVALID', 'and nothing to take');
  });
};
