'use strict';
// town.test — bigger moves B1 (design/playtest/round4/bigger/build-calls.md): the town has a week, and the other bookers
// in it deal with the player. The user: "About 2 venues with shows Thu to Sat, plus a house show or two a month. Some
// empty nights stay empty", and the bookers "text you, hand over a night they aren't using, share a touring band, and
// sometimes clash with you for a date". All of it lives in js/engine/world/rooms.js.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Rooms', 'Shows', 'Bands', 'Requests', 'Night'], 'the town week')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const SEEDS = 6, WEEKS = 12, TFS = [3, 4, 5];

  /* a game with the clock moved by hand: Rooms.daily every morning, Rooms.weekly at each week's close */
  function run(seed, weeks, each) {
    const state = H.newGame(SB, { seed: seed, tutorial: false });
    for (let w = 0; w < weeks; w++) {
      for (let d = w * 7; d < w * 7 + 7; d++) { state.clock.day = d; state.clock.week = w; SB.Rooms.daily(state, d); if (each) each(state, d); }
      SB.Rooms.weekly(state);
    }
    return state;
  }
  const calendarOf = state => JSON.stringify(state.otherShows.map(o => [o.id, o.day, o.roomId, o.bookerId, o.status, o.headliner || '', (o.bands || []).join('+')]));
  const monthOf = day => { const d = SB.time.date(day); return d.y + '-' + d.m; };

  H.section(t, 'the town runs a week', () => {
    let venueShows = 0, outside = 0, outsideAtVenue = 0, fullWeeks = 0, fullOk = true, monthsBad = [], monthsSeen = 0, named = true, roomNamed = true, rows = 0;
    for (let s = 0; s < SEEDS; s++) {
      const everyRow = {};
      const state = run('town-' + s, WEEKS, st => {
        SB.Rooms.townWeek(st).forEach(r => { everyRow[r.id] = r; });
      });
      const venues = state.town.venues || [];
      if (s === 0) {
        t.eq(venues.length, 2, 'the town has two show venues');
        t.ok(venues.every(id => state.rooms[id] && state.rooms[id].kind !== 'HOUSE' && state.rooms[id].zoneId === 'city'), 'neither is a house and both are in town');
        t.eq(venues.map(id => state.rooms[id].kind).join(' '), 'BAR CLUB', 'a bar and a club first (in Pensacola the Rusty Cleat and the Second Watch)');
        t.ok(typeof state.town.word === 'number' && !!state.town.forecast, 'state.town keeps what it had (word, forecast)');
      }
      const played = state.otherShows.filter(o => o.status === 'PLAYED' && o.roomId && state.rooms[o.roomId] && state.rooms[o.roomId].zoneId === 'city');
      const byMonth = {};
      for (let w = 0; w < WEEKS; w++) {
        const taken = {};
        played.forEach(o => {
          if (SB.time.week(o.day) !== w || venues.indexOf(o.roomId) < 0 || TFS.indexOf(SB.time.dow(o.day)) < 0) return;
          venueShows++; taken[o.roomId + ':' + o.day] = true;
        });
        fullWeeks++;
        if (Object.keys(taken).length > 5) fullOk = false;
      }
      played.forEach(o => {
        const house = state.rooms[o.roomId].kind === 'HOUSE';
        if (house) byMonth[monthOf(o.day)] = (byMonth[monthOf(o.day)] || 0) + 1;
        else { outside++; if (venues.indexOf(o.roomId) >= 0) outsideAtVenue++; }
      });
      /* day 0 is Monday 18 January 2027: twelve weeks hold all of February and March */
      ['2027-2', '2027-3'].forEach(m => { monthsSeen++; if (!(byMonth[m] >= 1 && byMonth[m] <= 2)) monthsBad.push('town-' + s + ' ' + m + ': ' + (byMonth[m] || 0)); });
      Object.keys(everyRow).forEach(id => { rows++; if (!everyRow[id].headliner) named = false; if (!everyRow[id].room) roomNamed = false; });
    }
    const perWeek = venueShows / (SEEDS * WEEKS);
    t.ok(perWeek >= 1.8 && perWeek <= 3.2, 'the two venues have 1.8 to 3.2 shows a week, Thursday to Saturday (' + perWeek.toFixed(2) + ')');
    t.ok(outside > 0 && outsideAtVenue / outside >= 0.85, 'at least 85% of the shows outside houses are at the two venues (' + (100 * outsideAtVenue / Math.max(1, outside)).toFixed(0) + '% of ' + outside + ')');
    t.eq(monthsBad.join('; '), '', 'a house show or two in every full month (' + monthsSeen + ' months)');
    t.ok(fullOk, 'every week leaves at least one of the six venue nights empty (' + fullWeeks + ' weeks)');
    t.ok(rows > 50 && named, 'every townWeek row carries a headliner (' + rows + ' rows)');
    t.ok(roomNamed, 'every townWeek row carries its room\'s name');
  });

  H.section(t, 'the same seed gives the same calendar', () => {
    const a = run('town-same', 4), b = run('town-same', 4), c = run('town-other', 4);
    t.eq(calendarOf(a), calendarOf(b), 'two runs of one seed agree show for show');
    t.ok(calendarOf(a) !== calendarOf(c), 'another seed gives another calendar');
    t.eq(JSON.stringify(a.town.venues), JSON.stringify(b.town.venues), 'and the same two venues');
  });

  H.section(t, 'an old save gets its town on the first morning', () => {
    const state = H.newGame(SB, { seed: 'town-old', tutorial: false });
    delete state.town.venues; delete state.town.filledTo; delete state.town.house; delete state.town.deals; delete state.town.next;
    t.eq(SB.Rooms.townWeek(state).length, 0, 'before the first morning nothing is listed (and nothing throws)');
    t.eq(SB.Rooms.deals(state).length, 0, 'no deals in a save that never had any');
    t.eq(JSON.stringify(SB.Rooms.nextStarts(state, 's1')), JSON.stringify({ night: null, band: null }), 'no next start either');
    SB.Rooms.daily(state, state.clock.day);
    t.eq((state.town.venues || []).length, 2, 'the first daily() picks the two venues');
    t.ok(typeof state.town.filledTo === 'number' && state.town.filledTo >= SB.time.week(state.clock.day) + 2, 'and fills this week and the two after');
    const rows = SB.Rooms.townWeek(state, state.clock.day, state.clock.day + 20);
    t.ok(rows.length >= 4, 'three weeks of the town are on the calendar (' + rows.length + ' shows)');
    t.ok(rows.every(r => r.status === 'CONFIRMED' && r.heads === null && r.played === false), 'booked shows, with no head count before they are played');
    t.ok(rows.every((r, i) => !i || rows[i - 1].day <= r.day), 'sorted by day');
    t.ok(rows.every(r => { const c = state.rooms[r.roomId].calendar[r.day]; return c && c.state === 'CONFIRMED' && c.holds.some(h => h.showId === r.id); }), 'each one holds its night on the room\'s calendar');
    const before = calendarOf(state);
    SB.Rooms.daily(state, state.clock.day);
    t.eq(calendarOf(state), before, 'a second daily() the same morning adds nothing');
    /* an old show with no headliner falls back to its last local */
    const o = state.otherShows.filter(x => x.roomId && (x.bands || []).length)[0];
    if (o) { delete o.headliner; const row = SB.Rooms.townWeek(state, o.day, o.day).filter(r => r.id === o.id)[0]; t.eq(row && row.headliner, state.bands[o.bands[o.bands.length - 1]].name, 'a show from an old save is named by its last local'); }
  });

  H.section(t, 'the player\'s nights are left alone', () => {
    const state = H.newGame(SB, { seed: 'town-mine', tutorial: false });
    const venueKinds = ['BAR', 'CLUB'];
    const bar = Object.keys(state.rooms).filter(id => state.rooms[id].kind === 'BAR')[0], club = Object.keys(state.rooms).filter(id => state.rooms[id].kind === 'CLUB')[0];
    /* the player holds every Friday and Saturday at the bar for three weeks */
    const mk = SB.Shows.create(state, { own: true, days: [4] });
    const mine = [4, 5, 11, 12, 18, 19];
    mine.forEach(d => { state.rooms[bar].calendar[d] = { state: 'HELD', holds: [{ by: 'player', state: 'SOFT', since: 0, expires: d, showId: mk.showId }] }; });
    SB.Rooms.daily(state, 0);
    t.ok(venueKinds.indexOf(state.rooms[state.town.venues[0]].kind) >= 0, 'the venues are picked');
    const onMine = state.otherShows.filter(o => o.roomId === bar && mine.indexOf(o.day) >= 0);
    t.eq(onMine.length, 0, 'no town show lands on a night the player holds at that room');
    t.ok(state.otherShows.some(o => o.roomId === club || o.roomId === bar), 'the town still has its shows');
  });

  /* ---------------- the bookers you deal with ---------------- */

  /* a game a week in, the first show behind the player */
  function dealGame(seed) {
    const state = run(seed, 1);
    state.clock.day = 7; state.clock.week = 1;
    state.player.showsPlayed = 1;
    return state;
  }
  /* a booked show of the player's in a house on that day */
  function playerShow(state, day) {
    const house = Object.keys(state.rooms).filter(id => state.rooms[id].kind === 'HOUSE' && !state.rooms[id].calendar[day])[0];
    const mk = SB.Shows.create(state, { own: true, days: [Math.max(day, state.clock.day + 1)] }), show = state.shows[mk.showId];
    show.day = day; show.roomId = house; show.status = 'CONFIRMED'; show.confirmedDay = state.clock.day;
    state.rooms[house].calendar[day] = { state: 'CONFIRMED', holds: [{ by: 'player', state: 'CONFIRMED', since: state.clock.day, expires: null, showId: show.id }] };
    return show;
  }
  const townShowAhead = (state, min) => state.otherShows.filter(o => o.status === 'CONFIRMED' && o.roomId && o.day >= state.clock.day + (min || 4))
    .sort((a, b) => a.day - b.day)[0];

  H.section(t, 'no deal before there is anything to deal about', () => {
    const walk = H.newGame(SB, { seed: 'deal-walk' });
    SB.Rooms.daily(walk, walk.clock.day);
    walk.player.showsPlayed = 0;
    t.ok(SB.Tutorial.walking(walk), 'a new game is walked through its first show');
    t.eq(SB.Rooms.dealTonight(walk), null, 'no deal while the first show is walked through');
    t.eq(SB.Rooms.spareFrom(walk, Object.keys(walk.bookers)[0]), null, 'and no spare night');
    const fresh = run('deal-fresh', 1);
    fresh.clock.day = 7;
    const o = townShowAhead(fresh, 4);
    playerShow(fresh, o.day);
    t.eq(SB.Rooms.dealTonight(fresh), null, 'no deal before the player has played a show, even with a clash on the calendar');
    fresh.player.showsPlayed = 1;
    const mine = playerShow(fresh, fresh.clock.day);
    t.eq(SB.Rooms.dealTonight(fresh), null, 'no deal on the player\'s own show night');
    mine.status = 'CANCELLED';
    t.ok(!!SB.Rooms.dealTonight(fresh), 'with a show played and no show tonight, the clash is put to the player');
  });

  H.section(t, 'a clash for a date', () => {
    const state = dealGame('deal-clash');
    const o = townShowAhead(state, 6), show = playerShow(state, o.day);
    const deal = SB.Rooms.dealTonight(state);
    t.ok(!!deal && deal.kind === 'CLASH', 'the player\'s booked show shares its night with a town show: a CLASH');
    if (!deal) return;
    t.eq(deal.showId, show.id, 'it names the player\'s show');
    t.eq(deal.roomId, o.roomId, 'and their room');
    t.eq(deal.day, o.day, 'and the night');
    t.ok(!!deal.booker && !!deal.room && !!deal.headliner, 'the view carries the booker, the room and their headliner by name');
    t.eq(deal.options.join(' '), 'ASK_MOVE SHARE LEAVE', 'three answers');
    t.eq(SB.Rooms.deals(state).length, 1, 'it is the one open deal');
    /* one open at a time, and one look a night */
    const o2 = state.otherShows.filter(x => x.status === 'CONFIRMED' && x.roomId && x.day > o.day)[0];
    if (o2) playerShow(state, o2.day);
    t.eq(SB.Rooms.dealTonight(state), null, 'a second call the same night makes nothing');
    state.clock.day += 1;
    t.eq(SB.Rooms.dealTonight(state), null, 'and nothing new while one is open');
    t.eq(SB.Rooms.answerDeal(state, 'nope', 'LEAVE').code, 'INVALID', 'an unknown deal is refused');
    t.eq(SB.Rooms.answerDeal(state, deal.id, 'TAKE').code, 'INVALID', 'an answer the deal does not have is refused');
    /* SHARE: each other's flyer at the door */
    const rel0 = SB.Rooms.bookerRel(state, deal.bookerId).value;
    const res = SB.Rooms.answerDeal(state, deal.id, 'SHARE');
    t.ok(res.ok && Array.isArray(res.records), 'SHARE is answered');
    t.near(show.mods.headsMul, 1.03, 1e-9, 'the player\'s show draws x1.03');
    t.eq(SB.Rooms.bookerRel(state, deal.bookerId).value, rel0 + 3, 'and the booker remembers it (+3)');
    t.eq(SB.Rooms.deals(state).length, 0, 'the deal is closed');
    t.eq(SB.Rooms.answerDeal(state, deal.id, 'LEAVE').code, 'INVALID', 'a closed deal cannot be answered again');
    /* the gap: the other clash waits DEAL.gap days from the last deal */
    if (o2) {
      state.clock.day += 1;
      t.eq(SB.Rooms.dealTonight(state), null, 'inside six days of the last deal nothing new comes');
      state.clock.day = state.town.deals[0].made + 6;
      if (o2.day - state.clock.day >= 4) { const d2 = SB.Rooms.dealTonight(state); t.ok(!!d2 && d2.kind === 'CLASH' && d2.day === o2.day, 'six days on, the next clash is put'); }
    }
  });

  H.section(t, 'asking them to move', () => {
    [[60, true], [40, false]].forEach(pair => {
      const state = dealGame('deal-move-' + pair[0]);
      const o = townShowAhead(state, 6), day0 = o.day;
      playerShow(state, o.day);
      state.bookers[o.bookerId].rel = pair[0];
      const deal = SB.Rooms.dealTonight(state);
      if (!deal) { t.fail('no clash was made at trust ' + pair[0]); return; }
      const res = SB.Rooms.answerDeal(state, deal.id, 'ASK_MOVE');
      t.ok(res.ok, 'ASK_MOVE is answered at trust ' + pair[0]);
      t.eq(res.moved, pair[1], pair[1] ? 'at 60 they move their show' : 'at 40 they keep the night');
      if (pair[1]) {
        t.ok(o.day !== day0 && Math.abs(o.day - day0) <= 7 && [3, 4, 5].indexOf(SB.time.dow(o.day)) >= 0, 'to a Thursday, Friday or Saturday within a week (' + (o.day - day0) + ' days)');
        const room = state.rooms[o.roomId];
        t.ok(!room.calendar[day0] || !room.calendar[day0].holds.some(h => h.showId === o.id), 'the old night is let go on the room\'s calendar');
        t.ok(room.calendar[o.day] && room.calendar[o.day].holds.some(h => h.showId === o.id && h.state === 'CONFIRMED'), 'and the new one is theirs');
        t.eq(SB.Rooms.bookerRel(state, o.bookerId).value, 58, 'asking costs a little (-2)');
      } else {
        t.eq(o.day, day0, 'their show stays where it was');
        t.eq(SB.Rooms.bookerRel(state, o.bookerId).value, 39, 'asking costs a little (-1)');
      }
    });
  });

  H.section(t, 'a spare night', () => {
    const state = dealGame('deal-spare');
    state.money.fund = 2000;
    const hall = Object.keys(state.rooms).filter(id => state.rooms[id].packId === 'lodge')[0];
    const bid = Object.keys(state.bookers).filter(id => (state.bookers[id].homeRooms || []).indexOf(hall) >= 0)[0];
    t.ok(!!hall && !!bid, 'the lodge and the booker who calls it home');
    /* recheck A3: a booker who hands over a night vouches for you, so the owner's feeling for a stranger no longer shuts it; a room that is closed still does */
    state.rooms[hall].open = false;
    t.eq(SB.Rooms.spareFrom(state, bid), null, 'a room that is closed is not handed over');
    state.rooms[hall].open = true;
    state.rooms[hall].ownerRel = 60;
    state.otherShows.forEach(o => { if (o.bookerId === bid && o.status === 'HELD' && o.hid) o.hid.firm = true; });   // every show they hold, they mean to play
    const deal = SB.Rooms.spareFrom(state, bid);
    t.ok(!!deal && deal.kind === 'SPARE_NIGHT', 'at their show, the booker has a night they are not using');
    if (!deal) return;
    t.eq(deal.roomId, hall, 'at their own room');
    t.ok(deal.day - state.clock.day >= 10 && deal.day - state.clock.day <= 21 && [3, 4, 5].indexOf(SB.time.dow(deal.day)) >= 0, 'a Thursday to Saturday 10 to 21 days out (' + (deal.day - state.clock.day) + ')');
    t.eq(deal.options.join(' '), 'TAKE PASS', 'take it or pass');
    t.eq(SB.Rooms.spareFrom(state, bid), null, 'one open at a time');
    const rel0 = SB.Rooms.bookerRel(state, bid).value, shows0 = Object.keys(state.shows).length;
    const res = SB.Rooms.answerDeal(state, deal.id, 'TAKE');
    t.ok(res.ok && !!res.showId, 'TAKE gives back the new show');
    const show = state.shows[res.showId];
    t.ok(!!show, 'the show is in the save');
    if (!show) return;
    t.eq(Object.keys(state.shows).length, shows0 + 1, 'one show was made');
    t.eq(show.roomId, hall, 'it is at that room');
    t.eq(show.day, deal.day, 'on that night');
    t.ok(res.booked === true && show.status === 'CONFIRMED', 'a yes is a yes: it is booked on the spot');
    t.ok(state.rooms[hall].calendar[deal.day].holds[0].by === 'player' && state.rooms[hall].calendar[deal.day].holds[0].state === 'CONFIRMED', 'the night is the player\'s on the calendar');
    t.eq(SB.Rooms.bookerRel(state, bid).value, rel0 + 2, 'the booker is +2');
    t.eq(SB.Rooms.deals(state).length, 0, 'the deal is closed');

    /* a held show they will not firm up is the night handed over, and it is dropped when taken */
    const s2 = dealGame('deal-spare-held');
    s2.money.fund = 2000;
    const hall2 = Object.keys(s2.rooms).filter(id => s2.rooms[id].packId === 'lodge')[0];
    const bid2 = Object.keys(s2.bookers).filter(id => (s2.bookers[id].homeRooms || []).indexOf(hall2) >= 0)[0];
    s2.rooms[hall2].ownerRel = 60;
    s2.otherShows.forEach(o => { if (o.bookerId === bid2 && o.status === 'HELD' && o.hid) o.hid.firm = true; });
    let day = s2.clock.day + 30; while (SB.time.dow(day) !== 5 || s2.rooms[hall2].calendar[day]) day++;
    s2.otherShows.push({ id: 'o900', bookerId: bid2, roomId: hall2, zoneId: 'city', day: day, slot: 'EVENING', bands: [], genres: ['hardcore'], ages: 'ALL', price: 7, status: 'HELD',
                         heads: null, q: null, tier: 1, touring: false, hostScore: null, hid: { firm: false, firmDay: s2.clock.day + 9 } });
    s2.rooms[hall2].calendar[day] = { state: 'HELD', holds: [{ by: bid2, state: 'SOFT', since: s2.clock.day, expires: s2.clock.day + 9, showId: 'o900' }] };
    const d2 = SB.Rooms.spareFrom(s2, bid2);
    t.ok(!!d2 && d2.day === day, 'the night of a show they are not going to firm up');
    if (!d2) return;
    /* the room wants something first: it is held for the player, exactly as take() holds it */
    s2.rooms[hall2].security = true;                      // this room will not go without security on the night
    const r2 = SB.Rooms.answerDeal(s2, d2.id, 'TAKE');
    t.ok(r2.ok && r2.held === true && r2.booked === false && r2.needs.length > 0, 'the room wants security first, so the night is held for the player (' + (r2.needs || []).map(n => n.k).join(',') + ')');
    t.ok(!s2.otherShows.some(o => o.id === 'o900'), 'the booker\'s own held show is dropped');
    const c = s2.rooms[hall2].calendar[day];
    t.ok(c && c.holds.length === 1 && c.holds[0].by === 'player' && s2.shows[r2.showId].status === 'DRAFT', 'the player holds it first in line, the show a draft until the room has what it asked for');
    /* PASS */
    const s3 = dealGame('deal-spare-pass');
    const hall3 = Object.keys(s3.rooms).filter(id => s3.rooms[id].packId === 'lodge')[0];
    const bid3 = Object.keys(s3.bookers).filter(id => (s3.bookers[id].homeRooms || []).indexOf(hall3) >= 0)[0];
    s3.rooms[hall3].ownerRel = 60;
    const d3 = SB.Rooms.spareFrom(s3, bid3), n0 = Object.keys(s3.shows).length;
    const r3 = d3 ? SB.Rooms.answerDeal(s3, d3.id, 'PASS') : null;
    t.ok(r3 && r3.ok && Object.keys(s3.shows).length === n0 && s3.town.deals[0].status === 'PASSED', 'PASS closes it and books nothing');
  });

  H.section(t, 'a shared band', () => {
    const state = dealGame('deal-share');
    const bid = Object.keys(state.bookers).sort()[1];
    state.people[bid].rel = 50;                           // met
    state.bookers[bid].rel = 50;                          // and well enough liked to pass a band along
    let deal = null, nights = 0;
    for (; nights < 400 && !(deal && deal.kind === 'SHARE_BAND'); nights++) {
      state.clock.day += 1; state.clock.week = SB.time.week(state.clock.day);
      SB.Rooms.daily(state, state.clock.day);
      if (SB.time.dow(state.clock.day) === 6) SB.Rooms.weekly(state);
      deal = SB.Rooms.dealTonight(state);
      if (deal && deal.kind !== 'SHARE_BAND') { SB.Rooms.answerDeal(state, deal.id, deal.options[deal.options.length - 1]); deal = null; }
    }
    t.ok(!!deal, 'a met booker who likes the player shares a touring band sooner or later (' + nights + ' nights)');
    if (!deal) return;
    t.eq(deal.bookerId, bid, 'from the booker the player has met');
    const before = Object.keys(state.requests).length, mail0 = state.mail.messages.length;
    const res = SB.Rooms.answerDeal(state, deal.id, 'TAKE');
    t.ok(res.ok && !!res.requestId, 'TAKE brings a request in');
    const q = state.requests[res.requestId];
    t.ok(!!q && Object.keys(state.requests).length === before + 1, 'one request was added');
    if (!q) return;
    t.eq(q.referrerId, bid, 'with that booker as its referrer');
    t.eq(q.kind, 'REFERRAL', 'a referral');
    t.ok(q.dates[0] - state.clock.day >= 11 && q.dates[0] - state.clock.day <= 25, 'for a night 12 to 24 days out (' + (q.dates[0] - state.clock.day) + ')');
    t.eq(state.mail.messages.length, mail0 + 1, 'the band\'s message is on the phone tonight');
    t.eq(state.bookers[bid].owed, 1, 'one is owed to the booker');
    t.eq(SB.Rooms.deals(state).length, 0, 'the deal is closed');
  });

  H.section(t, 'a deal nobody answers lapses', () => {
    const state = dealGame('deal-lapse');
    const o = townShowAhead(state, 8);
    playerShow(state, o.day);
    const deal = SB.Rooms.dealTonight(state);
    if (!deal) { t.fail('no deal to lapse'); return; }
    const rel0 = SB.Rooms.bookerRel(state, deal.bookerId).value;
    t.eq(deal.until, state.clock.day + 3, 'it stands three days');
    SB.Rooms.daily(state, state.clock.day + 2);
    t.eq(SB.Rooms.deals(state).length, 1, 'two days on it is still open');
    SB.Rooms.daily(state, state.clock.day + 3);
    t.eq(SB.Rooms.deals(state).length, 0, 'three days on it has lapsed');
    t.eq(state.town.deals[0].status, 'LAPSED', 'marked LAPSED');
    t.eq(SB.Rooms.bookerRel(state, deal.bookerId).value, rel0, 'with no penalty');
    t.eq(SB.Rooms.answerDeal(state, deal.id, 'LEAVE').code, 'INVALID', 'and it cannot be answered any more');
  });
};
