/* Scene Booker — engine/world/rooms.js
 * SB.Rooms: rooms, their calendars ten weeks ahead, holds (first and second in line, challenge, confirm, release),
 * owners, standing and incidents, rooms closing and opening, and the other bookers in town with their shows.
 * Owner: E3b. Streams: ROOMS (owners, standing, closures), BOOKERS (other bookers, challenges), TEXT (lines).
 * Spec: design/spec/02-engine.md 4.3 and 7.14; 01-state 2.3 and 2.4; mechanics 7.
 *
 * Calendar shape (01-state 2.3): room.calendar[day] = { state: NIGHT_STATE, holds: [Hold], label? }.
 * Hold = { by: 'player' | bookerId, state: HOLD, since: day, expires: day | null, showId, challenge?: { by, until } }.
 * A player's hold always names a live player show; a booker's hold always names one of that booker's OtherShows
 * (its id 'o12' in showId). daily() removes any hold whose show is gone, so every hold belongs to a live show.
 */
SB.module('Rooms', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;

  /* Bigger moves B1 and B5 (design/playtest/round4/bigger/build-calls.md). SB.time.dow: 0 is Monday, so 3, 4, 5 are
   * Thursday to Saturday. */
  var TOWN = { venues: 2, kinds: ['BAR', 'CLUB', 'HALL', 'DIY'], perWeek: [2, 3], dows: [3, 4, 5], dowWeight: [1, 2, 2],
               housePerMonth: [1, 2], ahead: 2, locals: [1, 1] };                                   // move to config
  var DEAL = { chance: .12, gap: 6, days: 3, moveAt: 50, shareAt: 40, shareMul: 1.03 };             // move to config
  var NEXT_GAP = [12, 16];                                                                          // move to config: the next show starts about two weeks out
  var DEAL_OPTIONS = { SPARE_NIGHT: ['TAKE', 'PASS'], SHARE_BAND: ['TAKE', 'PASS'], CLASH: ['ASK_MOVE', 'SHARE', 'LEAVE'] };
  /* What the game says back after a deal is answered, in its own voice. What the booker says is written elsewhere. */
  var DEAL_SAY = {
    CLOSED: 'That offer is closed.',
    SPARE_PASS: 'You told {booker} to keep the night.',
    SHARE_TAKE: '{booker} gave the band your number. Their message is on your phone.',
    SHARE_NONE: '{booker} asked around, and the band already has a show that week.',
    SHARE_PASS: 'You told {booker} you can\'t take a band right now.',
    CLASH_MOVED: '{booker} moved their show to {night}.',
    CLASH_KEPT: '{booker} is keeping the night. Both shows are on {night}.',
    CLASH_SHARE: 'Both shows will have each other\'s flyer at the door.',
    CLASH_LEAVE: 'You left it alone. Both shows are on {night}.',
    NEXT_ALREADY: 'You already took that night.',
    NEXT_NONE: 'That night is not open any more.'
  };

  /* ------------------------------------------------------------------ */
  /* small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function today(state) { return (state.clock && typeof state.clock.day === 'number') ? state.clock.day : 0; }
  function week(state) { return (state.clock && typeof state.clock.week === 'number') ? state.clock.week : Math.floor(today(state) / 7); }
  function half(state) { return (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY'; }
  function rngT(state) { return SB.rng.stream(state, E.STREAM.TEXT); }

  function rec(state, t, payload, text, showId) {
    var r = { t: t, day: today(state), half: half(state), showId: showId || null, text: text || '' }, k;
    for (k in payload) r[k] = payload[k];
    return r;
  }

  /* A line from content, or '' when the path is empty. */
  function line(state, path, slots) {
    if (SB.text.off || !SB.text.has(path)) return '';
    return SB.text.line(path, slots || {}, rngT(state));
  }

  /* The sentence for a refusal: the owner's own words when content has them, else the refusal's fallback. */
  function refuse(state, code, path, slots) {
    var why = path ? line(state, path, slots) : '';
    if (!why) why = line(state, 'strings.refuse.' + code, slots);
    return U.no(code, why);
  }

  function stageOf(v) {
    var cuts = C.TRUST_STAGES, keys = E.STAGE, i, n = 0;
    for (i = 0; i < cuts.length; i++) if (v >= cuts[i]) n = i + 1;
    return [keys.SOUR, keys.STRANGER, keys.WORKING, keys.TRUSTED, keys.ALLY][n];
  }

  function personName(state, id) {
    var p = state.people && state.people[id];
    if (!p) return '';
    if (p.nick) return p.nick;
    return [p.first, p.last].filter(Boolean).join(' ');
  }

  function getRoom(state, roomId, where) {
    var r = state.rooms && state.rooms[roomId];
    if (!r) SB.fail(where || 'Rooms', 'unknown room "' + roomId + '"');
    return r;
  }

  function getBooker(state, bookerId, where) {
    var b = state.bookers && state.bookers[bookerId];
    if (!b) SB.fail(where || 'Rooms', 'unknown booker "' + bookerId + '"');
    return b;
  }

  function ownerKind(state, room) {
    var p = state.people && state.people[room.ownerId];
    if (p && p.ownerKind) return p.ownerKind;
    switch (room.kind) {
      case 'HOUSE': return 'HOST';
      case 'BAR': return 'BAR_OWNER';
      case 'HALL': return 'HALL_MANAGER';
      case 'SHOP': return 'SHOP_OWNER';
      case 'CLUB': case 'BIG': return 'TALENT_BUYER';
      default: return 'LANDLORD';
    }
  }

  function ownerPath(state, room, key) { return 'people.owner.' + ownerKind(state, room) + '.' + key; }

  function bookerPath(state, bookerId, key) {
    var b = state.bookers && state.bookers[bookerId];
    return 'people.booker.' + ((b && b.kind) || 'GENRE') + '.' + key;
  }

  function maxHolds(room) { return C.HOLDS_MAX[room.kind] || C.HOLDS_MAX.def; }

  function isWeekend(day) { var d = SB.time.dow(day); return d === 4 || d === 5; }

  function liveShow(state, showId) {
    var s = state.shows && state.shows[showId];
    return !!s && (s.status === 'DRAFT' || s.status === 'CONFIRMED');
  }

  function otherShowById(state, id) {
    var list = state.otherShows || [], i;
    for (i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function cell(room, day) { return room.calendar ? room.calendar[day] || null : null; }

  function nightState(c) {
    var i;
    if (!c) return 'OPEN';
    if (c.state === 'OWN') return 'OWN';
    for (i = 0; i < c.holds.length; i++) if (c.holds[i].state === 'CONFIRMED') return 'CONFIRMED';
    return c.holds.length ? 'HELD' : 'OPEN';
  }

  /* Recompute a night's state; drop the entry when nothing is on it. */
  function tidyNight(room, day) {
    var c = cell(room, day);
    if (!c) return;
    if (c.state === 'OWN') return;
    c.state = nightState(c);
    if (c.state === 'OPEN') delete room.calendar[day];
  }

  function ensureCell(room, day) {
    if (!room.calendar) room.calendar = {};
    if (!room.calendar[day]) room.calendar[day] = { state: 'OPEN', holds: [] };
    return room.calendar[day];
  }

  function holdIndex(c, by, showId) {
    var i;
    if (!c) return -1;
    for (i = 0; i < c.holds.length; i++) {
      if (c.holds[i].by === by && (showId === undefined || c.holds[i].showId === showId)) return i;
    }
    return -1;
  }

  /* Every day key of a room's calendar, sorted (01-state 4: never rely on key order). */
  function days(room) {
    return Object.keys(room.calendar || {}).map(Number).sort(function (a, b) { return a - b; });
  }

  function roomIds(state) { return Object.keys(state.rooms || {}); }

  /* Every player hold of a show, wherever it is. */
  function playerHolds(state, showId) {
    var out = [];
    roomIds(state).forEach(function (rid) {
      var room = state.rooms[rid];
      days(room).forEach(function (d) {
        var c = room.calendar[d], i;
        for (i = 0; i < c.holds.length; i++) {
          if (c.holds[i].by === 'player' && c.holds[i].showId === showId) out.push({ room: room, day: d, idx: i, hold: c.holds[i] });
        }
      });
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* relationships                                                       */
  /* ------------------------------------------------------------------ */

  function relRecord(state, id, name, from, to, k) {
    return rec(state, 'TRUST', { id: id, name: name, d: U.round(to - from, 2), k: k, value: to,
                                 stage: stageOf(to), stageChanged: stageOf(from) !== stageOf(to) }, '');
  }

  /* Owner relationship. k 'VISIT' lifts a stranger to OWNER.stranger first (then adds d each time after);
   * k 'VOUCH' lifts to at least OWNER.vouched (02-engine 7.14). */
  function adjustRel(state, roomId, d, k) {
    var room = getRoom(state, roomId, 'Rooms.adjustRel');
    if (typeof d !== 'number' || !isFinite(d)) SB.fail('Rooms.adjustRel', 'd is not a number');
    var from = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start, to = from;
    if (k === 'VISIT' && from < C.OWNER.stranger) to = C.OWNER.stranger;
    else if (k === 'VOUCH') to = Math.max(from, C.OWNER.vouched);
    else to = from + d;
    to = U.round(U.clamp(to, 0, 100), 2);
    room.ownerRel = to;
    return relRecord(state, room.ownerId || room.id, personName(state, room.ownerId) || room.name, from, to, k);
  }

  function rel(state, roomId) {
    var room = getRoom(state, roomId, 'Rooms.rel');
    var v = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start;
    return { value: v, stage: stageOf(v) };
  }

  function bookerRel(state, bookerId) {
    var b = getBooker(state, bookerId, 'Rooms.bookerRel');
    var v = typeof b.rel === 'number' ? b.rel : C.BOOKERS.relStart;
    return { value: v, stage: stageOf(v) };
  }

  function adjustBookerRel(state, bookerId, d, k) {
    var b = getBooker(state, bookerId, 'Rooms.adjustBookerRel');
    if (typeof d !== 'number' || !isFinite(d)) SB.fail('Rooms.adjustBookerRel', 'd is not a number');
    var from = typeof b.rel === 'number' ? b.rel : C.BOOKERS.relStart;
    var to = U.round(U.clamp(from + d, 0, 100), 2);
    b.rel = to;
    return relRecord(state, bookerId, personName(state, bookerId), from, to, k);
  }

  /* ------------------------------------------------------------------ */
  /* the gates: who will hold a night, and what confirming needs         */
  /* ------------------------------------------------------------------ */

  /* Why the owner would not grant the player a hold. day may be null (bookable "today", any weeknight). */
  function holdGate(state, room, day, showId) {
    var r = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start, c, path = ownerPath(state, room, 'HOLD_NO');
    var slots = { room: room.name, date: day === null ? '' : SB.time.date(day).d, dow: day === null ? '' : SB.time.fmt(day, 'dow') };
    if (!room.open) return refuse(state, 'TAKEN', null, slots);
    if (r < C.OWNER.stranger) return refuse(state, 'RELATIONSHIP', path, slots);
    if (room.kind === 'BAR' || room.kind === 'CLUB') {
      if (r < C.OWNER.weeknights) return refuse(state, 'RELATIONSHIP', path, slots);
      if (day !== null && isWeekend(day) && r < C.OWNER.weekends) return refuse(state, 'RELATIONSHIP', path, slots);
    }
    if ((room.kind === 'DIY' || room.kind === 'SHOP' || room.kind === 'OUTDOOR') && !(room.deposit > 0) && r < C.OWNER.vouched) {
      return refuse(state, 'RELATIONSHIP', path, slots);
    }
    if (day !== null) {
      if (day < today(state)) return refuse(state, 'INVALID', null, slots);
      c = cell(room, day);
      if (showId && c && c.holds.some(function (h) { return h.by === 'player' && h.showId !== showId && liveShow(state, h.showId); })) {
        return U.no('TAKEN', 'You already hold that night for another show.');
      }
      var ns = nightState(c);
      if (ns === 'OWN' || ns === 'CONFIRMED') return refuse(state, 'TAKEN', path, slots);
      if (c && c.holds.length >= maxHolds(room)) return refuse(state, 'TOO_MANY', path, slots);
    }
    return U.yes();
  }

  function discountOf(room) { return (room.ownerRel || 0) >= C.OWNER.discount ? C.OWNER.discountPct : 0; }

  /* Shows in town (the player's, played) at or above ABOUT against Par: a club's track record. */
  function trackRecord(state) {
    var n = 0;
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (s.status === 'PLAYED' && s.result && (s.result.vsPar === 'ABOUT' || s.result.vsPar === 'OVER' || s.result.vsPar === 'WAY_OVER')) n++;
    });
    return n;
  }

  function billCounts(show) {
    var out = { touring: 0, locals: 0 }, slots = (show && show.bill && show.bill.slots) || [], i;
    for (i = 0; i < slots.length; i++) {
      if (slots[i].confirmed === false) continue;
      if (slots[i].role === 'TOURING') out.touring++; else out.locals++;
    }
    return out;
  }

  /* What a room needs before it confirms (02-engine 7.14), as [{ k, text, met }]. k is a content key of jobs.needs. */
  function confirmNeeds(state, room, show) {
    var r = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start, out = [], deposit = depositOf(room);
    var slots = { deposit: deposit, room: room.name, insurance: insuranceCost(state, room) };
    function add(k, met) { out.push({ k: k, text: line(state, 'jobs.needs.' + k, slots), met: !!met }); }
    var bc = billCounts(show);
    switch (room.kind) {
      case 'HOUSE':
        add('HOST_TRUSTS_YOU', r >= C.OWNER.stranger);
        break;
      case 'DIY':
        add('VOUCH', r >= C.OWNER.vouched || (room.playerShows || 0) >= 2);
        if (deposit > 0) add('DEPOSIT', SB.Money.canCover(state, deposit));
        break;
      case 'HALL': case 'BIG':
        add('DEPOSIT', deposit > 0 ? SB.Money.canCover(state, deposit) : true);
        break;
      case 'BAR':
        add('TOURING_AND_LOCAL', bc.touring >= 1 && bc.locals >= 1);
        break;
      case 'CLUB':
        /* SPEC?: "a locked bill and (three shows in town at vsPar >= ABOUT, or the deposit)". A club with no deposit
         * offers only the track record; the smaller reading is used: no deposit means the track record is needed. */
        add('FULL_BILL', !!(show && show.bill && show.bill.locked));
        add(deposit > 0 ? 'DEPOSIT' : 'FULL_BILL', deposit > 0 ? (trackRecord(state) >= 3 || SB.Money.canCover(state, deposit)) : trackRecord(state) >= 3);
        break;
      default:
        add('ASK_NICELY', r >= C.OWNER.stranger);
        if (deposit > 0) add('DEPOSIT', SB.Money.canCover(state, deposit));
    }
    /* security and event insurance, where the room will not go without them (C.SECURITY, C.INSURANCE) */
    if (securityRequired(room)) add('SECURITY', !!(show && show.crew && show.crew.security));
    if (insuranceRequired(room)) add('INSURANCE', !!(show && (show.insure || insuranceBought(state, show.id) > 0)));
    return out;
  }

  function depositOf(room) {
    return Math.round((room.deposit || 0) * 1);
  }

  /* ------------------------------------------------------------------ */
  /* security and event insurance (C.SECURITY, C.INSURANCE)              */
  /* ------------------------------------------------------------------ */

  function priceIndex(state) {
    var p = null;
    try { p = SB.Cities.pack(state); } catch (e) { p = null; }
    return p && p.money && typeof p.money.priceIndex === 'number' ? p.money.priceIndex : 1;
  }
  /* A pack's room may say security: true or false; otherwise the kind and the size decide. */
  function securityRequired(room) {
    if (!room) return false;
    if (room.security === true || room.security === false) return room.security;
    return C.SECURITY.kinds.indexOf(room.kind) >= 0 || (room.kind === 'HALL' && (room.cap || 0) >= C.SECURITY.hallCap);
  }
  function insuranceRequired(room) {
    if (!room) return false;
    if (room.insurance === true || room.insurance === false) return room.insurance;
    return C.INSURANCE.kinds.indexOf(room.kind) >= 0 || (room.cap || 0) >= C.INSURANCE.capAt;
  }
  function insuranceCost(state, room) {
    return room ? Math.round((C.INSURANCE.base + C.INSURANCE.perCap * (room.cap || 0)) * priceIndex(state)) : 0;
  }
  /* what was paid for the show's insurance (it is bought when the date confirms) */
  function insuranceBought(state, showId) {
    var led = (state.money && state.money.ledger) || [], i, n = 0;
    if (!showId) return 0;
    for (i = 0; i < led.length; i++) if (led[i].showId === showId && led[i].cat === 'INSURANCE' && led[i].amount < 0) n -= led[i].amount;
    return n;
  }
  /* What the show page says about security and insurance for a room (and a show, when given):
   *   security:  { required, recommended, why: ['SKETCHY' | 'BIG' | 'ROWDY'], chill, rate, personId, on }
   *   insurance: { required, cost, on, bought } */
  function crewRules(state, roomId, showId) {
    var room = roomId && state.rooms ? state.rooms[roomId] || null : null, show = showId && state.shows ? state.shows[showId] || null : null;
    var why = [], rowdy = false, sec = null, ids = Object.keys(state.people || {}), i, p, pi = priceIndex(state);
    if (room && (room.sketch || 0) >= C.SECURITY.sketchy) why.push('SKETCHY');
    if (show && show.label === 'BIG') why.push('BIG');
    if (show && show.bill) show.bill.slots.forEach(function (s) {
      var b = state.bands && state.bands[s.bandId];
      if (b && C.ROOM_GENRE.pit.indexOf(b.genre) >= 0) rowdy = true;
    });
    if (rowdy) why.push('ROWDY');
    for (i = 0; i < ids.length && !sec; i++) {
      p = state.people[ids[i]];
      if (p && (!p.state || p.state === 'ACTIVE') && (p.roles || []).indexOf('SECURITY') >= 0 && p.met !== null && p.met !== undefined) sec = p;
    }
    return {
      security: { required: securityRequired(room), recommended: !securityRequired(room) && why.length > 0, why: why,
                  chill: !!(room && C.SECURITY.chill.indexOf(room.kind) >= 0), personId: sec ? sec.id : null,
                  rate: sec && typeof sec.rate === 'number' ? sec.rate : Math.round(C.PAY.SECURITY[0] * pi),
                  on: !!(show && show.crew && show.crew.security) },
      insurance: { required: insuranceRequired(room), cost: insuranceCost(state, room),
                   on: !!(show && (show.insure || insuranceBought(state, show.id) > 0)), bought: show ? insuranceBought(state, show.id) : 0 }
    };
  }

  /* ------------------------------------------------------------------ */
  /* views                                                               */
  /* ------------------------------------------------------------------ */

  function get(state, roomId) { return getRoom(state, roomId, 'Rooms.get'); }

  function list(state, filter) {
    filter = filter || {};
    return roomIds(state).filter(function (id) {
      var r = state.rooms[id];
      if (filter.zoneId && r.zoneId !== filter.zoneId) return false;
      if (filter.kind && (Array.isArray(filter.kind) ? filter.kind.indexOf(r.kind) < 0 : r.kind !== filter.kind)) return false;
      if (filter.open === true && !r.open) return false;
      if (filter.open === false && r.open) return false;
      if (filter.bookable && !holdGate(state, r, null).ok) return false;
      return true;
    });
  }

  function terms(state, roomId, showId) {
    var room = getRoom(state, roomId, 'Rooms.terms');
    var show = showId ? state.shows && state.shows[showId] : null;
    if (showId && !show) SB.fail('Rooms.terms', 'unknown show "' + showId + '"');
    var disc = discountOf(room);
    var rent = Math.round((room.rent || 0) * (1 - disc)), houseCosts = Math.round((room.houseCosts || 0) * (1 - disc));
    var deposit = depositOf(room), parts = [];
    /* SPEC?: TermsView.words has no content path; it is assembled from money figures only. */
    if (rent > 0) parts.push('rent ' + SB.text.money(rent));
    if (deposit > 0) parts.push(SB.text.money(deposit) + ' deposit');
    if (room.soundFee > 0) parts.push(SB.text.money(room.soundFee) + ' sound');
    if (houseCosts > 0) parts.push(SB.text.money(houseCosts) + ' off the top');
    if (room.split !== null && room.split !== undefined && room.kind === 'CLUB') parts.push(Math.round(room.split * 100) + '/' + Math.round((1 - room.split) * 100));
    if (room.hostCut > 0 && room.kind === 'HOUSE') parts.push(SB.text.money(room.hostCut) + ' to the host');
    return { rent: rent, deposit: deposit, soundFee: room.soundFee || 0, houseCosts: houseCosts,
             split: room.split === undefined ? null : room.split, hostCut: room.hostCut || 0, discount: disc,
             needs: confirmNeeds(state, room, show), words: parts.join(' + ') };
  }

  function keyOf(fam, a, b) { return fam + ':' + a + (b === undefined ? '' : ':' + b); }

  function rangeOr(state, key, fallback) {
    var r = null;
    if (SB.Notebook && typeof SB.Notebook.range === 'function') r = SB.Notebook.range(state, key);
    return r || fallback;
  }

  function flatRange(v) {
    var x = typeof v === 'number' ? v : 0;
    return { lo90: x, lo50: x, hi50: x, hi90: x, conf: 0, src: 'PRIOR', seen: null, text: String(Math.round(x)), known: false };
  }

  function publicFields(room) {
    var out = {}, k;
    for (k in room) {
      if (k === 'hid' || k === 'calendar') continue;
      out[k] = U.copy(room[k]);
    }
    return out;
  }

  function card(state, roomId) {
    var room = getRoom(state, roomId, 'Rooms.card'), v = publicFields(room), r = rel(state, roomId), w = week(state);
    var ratios = [];
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (s.roomId === roomId && s.status === 'PLAYED' && s.result && s.result.par && s.result.par.heads > 0) {
        ratios.push(s.result.heads / s.result.par.heads);
      }
    });
    v.ownerName = personName(state, room.ownerId);
    v.ownerStage = r.stage;
    v.terms = terms(state, roomId, null);
    v.capRange = rangeOr(state, keyOf('roomcap', roomId), flatRange(room.cap));
    v.gens = [0, 1, 2].map(function (g) { return rangeOr(state, keyOf('roomgen', roomId, g), flatRange(0)); });
    v.fit = rangeOr(state, keyOf('roomfit', roomId), flatRange(0));
    v.needs = v.terms.needs.map(function (n) { return { text: n.text, met: n.met }; });
    v.yours = { shows: room.playerShows || 0, avgVsPar: ratios.length ? U.round(U.mean(ratios), 2) : null };
    v.incidents = (room.incidents || []).map(function (i) {
      return { week: i.week, text: line(state, 'people.owner.' + ownerKind(state, room) + '.AFTER_BAD', { room: room.name }) || '',
               kind: i.kind, fading: w - i.week >= C.STANDING.cleanWeeks };
    });
    v.canHold = holdGate(state, room, null);
    /* the card says plainly what stands in the way; the owner's own words come only after you ask (fix list 2.17) */
    if (v.canHold && v.canHold.ok === false && v.canHold.code === 'RELATIONSHIP') v.canHold = U.no('RELATIONSHIP', '');
    v.facts = facts(state, roomId);
    v.howIn = howIn(state, room);
    return v;
  }

  /* What kind of night the room allows, as plain facts: how many fit, when the music stops, who runs it, where to park,
   * what the neighbors are like, whether there is a PA, who can come in. Only what the room's own record or its city
   * pack says: a house carries the plain facts a house has (fictional), a named venue carries nothing the pack does not. */
  function facts(state, roomId) {
    var room = getRoom(state, roomId, 'Rooms.facts'), pk = null, i, rs, r = rel(state, roomId), house = room.kind === 'HOUSE' || room.kind === 'OUTDOOR';
    try { rs = SB.Cities.pack(state).rooms || []; for (i = 0; i < rs.length; i++) if (rs[i].id === room.packId) pk = rs[i]; } catch (e) { pk = null; }
    return {
      cap: room.cap, curfew: typeof room.curfew === 'number' ? room.curfew : null,
      host: personName(state, room.ownerId), hostStage: r.stage, hostKind: ownerKind(state, room),
      parking: (pk && pk.parking) || (room.kind === 'HOUSE' ? 'street' : null),
      neighbor: (pk && pk.neighbor) || (room.kind === 'HOUSE' ? 'close' : null),
      pa: room.soundFee > 0 ? 'HOUSE_SOUND' : (room.pa >= 0.6 ? 'REAL' : (room.pa >= 0.4 ? 'SMALL' : 'NONE')),
      soundFee: room.soundFee || 0, ages: (room.ages || ['ALL']).slice(), outdoor: !!room.outdoor, house: house,
      drinks: room.kind === 'BAR' || room.kind === 'CLUB' || room.kind === 'HALL' && (room.ages || []).indexOf('A21') >= 0
    };
  }

  /* what stands between the player and a night here: the steps, each with whether it is done (fix list 4.2) */
  function howIn(state, room) {
    var r = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start, out = [], need;
    if (!room.open) return { ok: false, closed: true, steps: [] };
    if (r < C.OWNER.stranger) out.push({ k: 'KNOW', met: false });
    if ((room.kind === 'BAR' || room.kind === 'CLUB') && r < C.OWNER.weeknights) out.push({ k: 'WEEKNIGHTS', met: false });
    if ((room.kind === 'BAR' || room.kind === 'CLUB') && r < C.OWNER.weekends) out.push({ k: 'WEEKENDS', met: false });
    if ((room.kind === 'DIY' || room.kind === 'SHOP' || room.kind === 'OUTDOOR') && !(room.deposit > 0) && r < C.OWNER.vouched) out.push({ k: 'VOUCH', met: false });
    try { need = confirmNeeds(state, room, null); } catch (e) { need = []; }
    need.forEach(function (n) {
      if (n.k === 'HOST_TRUSTS_YOU' || n.k === 'ASK_NICELY' || out.some(function (x) { return x.k === n.k; })) return;
      out.push({ k: n.k, met: !!n.met, text: n.text });
    });
    return { ok: out.every(function (x) { return x.met; }), steps: out };
  }

  function calendar(state, roomId, fromDay, n) {
    var room = getRoom(state, roomId, 'Rooms.calendar'), out = [], d, c, known, t = today(state);
    if (typeof fromDay !== 'number') fromDay = t;
    if (typeof n !== 'number') n = C.HOLD.calendarWeeks * 7;
    known = (room.ownerRel || 0) > C.OWNER.stranger;
    for (d = fromDay; d < fromDay + n; d++) {
      c = cell(room, d);
      out.push({
        day: d, state: nightState(c), label: (c && c.label) || '',
        holds: c ? c.holds.map(function (h, i) {
          var mine = h.by === 'player';
          return { by: mine ? 'player' : (known ? h.by : null), byName: mine ? '' : (known ? personName(state, h.by) : ''),
                   state: h.state, rank: i + 1, expiresIn: h.expires === null || h.expires === undefined ? null : h.expires - t,
                   mine: mine, showId: mine ? h.showId : null };
        }) : [],
        known: known
      });
    }
    return out;
  }

  function stripOther(o) {
    var out = {}, k;
    for (k in o) if (k !== 'hid') out[k] = U.copy(o[k]);
    return out;
  }

  function otherShows(state, fromDay, toDay) {
    var t = today(state);
    if (typeof fromDay !== 'number') fromDay = t;
    if (typeof toDay !== 'number') toDay = fromDay + C.HOLD.calendarWeeks * 7;
    return (state.otherShows || []).filter(function (o) {
      if (o.day < fromDay || o.day > toDay) return false;
      if (o.status === 'CONFIRMED' || o.status === 'PLAYED') return true;
      var room = o.roomId && state.rooms && state.rooms[o.roomId];
      return !!room && (room.ownerRel || 0) > C.OWNER.stranger;
    }).sort(function (a, b) { return a.day - b.day; }).map(stripOther);
  }

  function bookers(state) {
    return Object.keys(state.bookers || {}).map(function (id) {
      var b = state.bookers[id];
      return { id: id, name: personName(state, id), kind: b.kind, genres: (b.genres || []).slice(),
               homeRooms: (b.homeRooms || []).map(function (rid) { return (state.rooms[rid] && state.rooms[rid].name) || rid; }),
               rel: bookerRel(state, id), active: b.active !== false };
    });
  }

  /* ------------------------------------------------------------------ */
  /* holds                                                               */
  /* ------------------------------------------------------------------ */

  function holdExpiry(state, room, day) {
    var t = today(state), e;
    if (room.kind === 'HOUSE') {
      e = day - C.HOLD_DAYS.HOUSE_UNTIL;
      /* SPEC?: a house holds "until three weeks before"; for a night already inside three weeks the hold would be
       * born lapsed. The smaller behavior: it lasts three days, never past the night itself. */
      if (e < t + 3) e = Math.min(day, t + 3);
      return e;
    }
    e = t + (C.HOLD_DAYS[room.kind] || 10);
    return Math.min(e, day);
  }

  /* Put a hold on a night. Returns { rank, expires }. */
  function placeHold(state, room, day, by, showId, expires) {
    var c = ensureCell(room, day);
    c.holds.push({ by: by, state: 'SOFT', since: today(state), expires: expires, showId: showId });
    c.state = nightState(c);
    return { rank: c.holds.length, expires: expires };
  }

  function removeHold(room, day, idx) {
    var c = cell(room, day);
    if (!c) return null;
    var h = c.holds.splice(idx, 1)[0];
    tidyNight(room, day);
    return h;
  }

  /* After a hold ahead of the player's went away: tell Shows the player is first now. */
  function promoted(state, room, day, records) {
    var c = cell(room, day), h;
    if (!c || !c.holds.length) return;
    h = c.holds[0];
    if (h.by === 'player' && liveShow(state, h.showId)) {
      records.push(rec(state, 'HOLD', { roomId: room.id, night: day, change: 'GRANTED' }, line(state, ownerPath(state, room, 'HOLD_YES'),
        { room: room.name, date: SB.time.date(day).d, dow: SB.time.fmt(day, 'dow'), curfew: SB.time.clock(room.curfew || 1380) }), h.showId));
      var s = state.shows[h.showId];
      if (s && s.status === 'DRAFT') SB.Shows.move(state, h.showId, { roomId: room.id, day: day, slot: s.slot || 'EVENING', hold: { rank: 1, expires: h.expires } });
    } else if (h.by !== 'player') {
      var o = otherShowById(state, h.showId);
      if (o && o.hid) o.hid.rank = 1;
    }
  }

  /* A booker's show loses its room: drop its hold and the OtherShow. */
  function dropOther(state, o) {
    var room = o.roomId && state.rooms && state.rooms[o.roomId], c, i;
    if (room) {
      c = cell(room, o.day);
      if (c) {
        for (i = c.holds.length - 1; i >= 0; i--) if (c.holds[i].showId === o.id) c.holds.splice(i, 1);
        tidyNight(room, o.day);
      }
    }
    state.otherShows = (state.otherShows || []).filter(function (x) { return x.id !== o.id; });
  }

  /* The player's hold on a night is overtaken: a booker confirmed it. */
  function playerLoses(state, room, day, records) {
    var c = cell(room, day), i, h;
    if (!c) return;
    for (i = c.holds.length - 1; i >= 0; i--) {
      h = c.holds[i];
      if (h.by === 'player' && h.state !== 'CONFIRMED') {
        c.holds.splice(i, 1);
        records.push(rec(state, 'HOLD', { roomId: room.id, night: day, change: 'LOST' }, '', h.showId));
        if (liveShow(state, h.showId) && SB.Shows && SB.Shows.notice) SB.Shows.notice(state, state.shows[h.showId], 'roomGone');
      }
    }
    tidyNight(room, day);
  }

  /* Let a hold go. With opts.roomId / opts.day only that hold; otherwise every hold of the show. */
  function release(state, showId, opts) {
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    if (typeof showId !== 'string') SB.fail('Rooms.release', 'showId must be a string');
    opts = opts || {};
    var found = playerHolds(state, showId).filter(function (x) {
      return (!opts.roomId || x.room.id === opts.roomId) && (opts.day === undefined || x.day === opts.day);
    });
    var records = [];
    if (!found.length) return refuse(state, 'INVALID');
    /* remove from the highest index down so the indexes stay valid */
    found.sort(function (a, b) { return b.idx - a.idx; });
    found.forEach(function (x) {
      var wasFirst = x.idx === 0, wasConfirmed = x.hold.state === 'CONFIRMED';
      removeHold(x.room, x.day, x.idx);
      records.push(rec(state, 'HOLD', { roomId: x.room.id, night: x.day, change: 'RELEASED' }, '', showId));
      if (!wasConfirmed) {
        /* mechanics 7.4: let go 21 days or more before, the owner +1; later, -3. A confirmed night is a cancellation,
         * which Shows.cancel costs on its own. */
        var early = x.day - today(state) >= C.HOLD.releaseEarlyDays;
        records.push(adjustRel(state, x.room.id, early ? C.HOLD.releaseEarly : C.HOLD.releaseLate, 'RELEASE'));
      }
      if (wasFirst) promoted(state, x.room, x.day, records);
    });
    if (SB.Week && typeof SB.Week.log === 'function') SB.Week.log(state, records);
    return U.yes({ records: records });
  }

  /* Confirm the player's hold for a show (02-engine 7.14). Takes the deposit. */
  function confirm(state, showId) {
    var show = state.shows && state.shows[showId];
    if (!show) SB.fail('Rooms.confirm', 'unknown show "' + showId + '"');
    if (!show.roomId || typeof show.day !== 'number') return refuse(state, 'NEEDS');
    var room = getRoom(state, show.roomId, 'Rooms.confirm'), c = cell(room, show.day), idx = holdIndex(c, 'player', showId), i;
    var slots = { room: room.name, date: SB.time.date(show.day).d, dow: SB.time.fmt(show.day, 'dow'), curfew: SB.time.clock(room.curfew || 1380) };
    if (idx < 0) return refuse(state, 'NEEDS', ownerPath(state, room, 'CONFIRM_NEEDS'), slots);
    if (c.holds[idx].state === 'CONFIRMED') return refuse(state, 'ALREADY');
    if (idx > 0) return refuse(state, 'TAKEN', ownerPath(state, room, 'HOLD_SECOND'), slots);
    var needs = confirmNeeds(state, room, show).filter(function (n) { return !n.met && n.k !== 'DEPOSIT'; });
    if (needs.length) return refuse(state, 'NEEDS', ownerPath(state, room, 'CONFIRM_NEEDS'), slots);
    var dep = depositOf(room), records = [], ins = show.insure && !(insuranceBought(state, showId) > 0) ? insuranceCost(state, room) : 0;
    if (ins > 0 && !SB.Money.canCover(state, dep + ins)) return refuse(state, 'NO_MONEY');
    if (dep > 0) {
      var paid = SB.Money.spend(state, dep, 'DEPOSIT', room.name, { showId: showId });
      if (!paid || !paid.ok) return refuse(state, 'NO_MONEY');
    }
    if (ins > 0) SB.Money.spend(state, ins, 'INSURANCE', room.name, { showId: showId });
    c.holds[idx].state = 'CONFIRMED';
    c.holds[idx].expires = null;
    delete c.holds[idx].challenge;
    /* everyone behind the player on that night loses it */
    for (i = c.holds.length - 1; i >= 0; i--) {
      if (i === idx) continue;
      var h = c.holds[i];
      c.holds.splice(i, 1);
      if (h.by !== 'player') {
        var o = otherShowById(state, h.showId);
        if (o) state.otherShows = state.otherShows.filter(function (x) { return x.id !== o.id; });
      } else if (h.showId && h.showId !== showId) {
        /* another of the player's own shows held this night: it loses it, with no dead roomId or hold left */
        var lost = state.shows && state.shows[h.showId];
        if (lost && lost.roomId === room.id && lost.day === show.day) { lost.hold = null; lost.roomId = null; }
        records.push(rec(state, 'HOLD', { roomId: room.id, night: show.day, change: 'RELEASED' }, '', h.showId));
      }
    }
    tidyNight(room, show.day);
    records.push(rec(state, 'HOLD', { roomId: room.id, night: show.day, change: 'CONFIRMED' },
                     line(state, ownerPath(state, room, 'CONFIRM_YES'), slots), showId));
    return U.yes({ records: records });
  }

  /* A yes is a yes (user, 2026-11-21): there is no second "confirm" message. The player's first hold on the show's own
   * night becomes the booking as soon as the room has what it asked for (confirmNeeds) and the deposit can be paid.
   * Called when a hold is granted (Mail) and every day (daily), so meeting a need later books it with no ask.
   * Also settles a hold some other path confirmed (an event) whose show is still a draft. Returns records. */
  function firmUp(state, showId, day) {
    var show = state.shows && state.shows[showId], room, c, idx, res, records = [];
    if (!show || show.status !== 'DRAFT' || !show.roomId || typeof show.day !== 'number') return records;
    if (state.clock && state.clock.phase === 'OVER') return records;
    room = state.rooms && state.rooms[show.roomId];
    c = room ? cell(room, show.day) : null;
    idx = c ? holdIndex(c, 'player', showId) : -1;
    if (idx !== 0) return records;
    if (c.holds[0].state !== 'CONFIRMED') {
      res = confirm(state, showId);
      if (!res || !res.ok) return records;
      records = records.concat(res.records || []);
    }
    if (SB.Shows && SB.Shows.onConfirmed) records = records.concat(SB.Shows.onConfirmed(state, showId, typeof day === 'number' ? day : today(state)) || []);
    return records;
  }

  /* The player challenges the first holder of a night they hold second. */
  function challenge(state, roomId, day) {
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    var room = getRoom(state, roomId, 'Rooms.challenge');
    if (typeof day !== 'number') SB.fail('Rooms.challenge', 'day must be a number');
    var c = cell(room, day), mine = holdIndex(c, 'player');
    if (!c || !c.holds.length) return refuse(state, 'INVALID');
    if (mine < 0) return refuse(state, 'NEEDS');
    if (mine === 0) return refuse(state, 'ALREADY');
    var first = c.holds[0];
    if (first.by === 'player' || first.state === 'CONFIRMED') return refuse(state, 'TAKEN');
    if (first.state === 'CHALLENGED') return refuse(state, 'ALREADY');
    if (!state.bookers || !state.bookers[first.by]) return refuse(state, 'INVALID');
    var hours = (room.ownerRel || 0) >= C.CHALLENGE_HOURS.friendlyAt ? C.CHALLENGE_HOURS.friendly : C.CHALLENGE_HOURS.base;
    first.state = 'CHALLENGED';
    first.challenge = { by: 'player', until: today(state) + Math.ceil(hours / 24) };
    var records = [rec(state, 'HOLD', { roomId: roomId, night: day, change: 'CHALLENGED' },
                       line(state, bookerPath(state, first.by, 'CHALLENGE'), { room: room.name, date: SB.time.date(day).d }), c.holds[mine].showId)];
    records.push(adjustBookerRel(state, first.by, -C.HOLD.challengeCost, 'CHALLENGE'));
    if (SB.Week && typeof SB.Week.log === 'function') SB.Week.log(state, records);
    return U.yes({ records: records, until: first.challenge.until });
  }

  /* ------------------------------------------------------------------ */
  /* answerAsk: ROOM_HOLD, ROOM_CONFIRM, HOLDER_RELEASE                  */
  /* ------------------------------------------------------------------ */

  /* SPEC?: Config.WAIT names HOST, BAR and HALL. DIY is read as BAR (a landlord answers like a bar), SHOP and OUTDOOR
   * as HOST (asking nicely), BIG as HALL. */
  function waitFor(room) {
    switch (room.kind) {
      case 'HOUSE': case 'SHOP': case 'OUTDOOR': return C.WAIT.HOST;
      case 'HALL': case 'BIG': return C.WAIT.HALL;
      default: return C.WAIT.BAR;
    }
  }

  function sendDays(r, w, inPerson) {
    if (inPerson) return 0;
    return r.range(w.days[0], w.days[1] + (w.days[1] > w.days[0] ? 0 : 0.0001));
  }

  function answerAsk(state, ask, phase) {
    if (!ask || typeof ask !== 'object') SB.fail('Rooms.answerAsk', 'no ask');
    if (phase !== 'SEND' && phase !== 'DELIVER') SB.fail('Rooms.answerAsk', 'phase must be SEND or DELIVER');
    switch (ask.kind) {
      case 'ROOM_HOLD': return phase === 'SEND' ? holdSend(state, ask) : holdDeliver(state, ask);
      case 'ROOM_CONFIRM': return phase === 'SEND' ? confirmSend(state, ask) : confirmDeliver(state, ask);
      case 'HOLDER_RELEASE': return phase === 'SEND' ? releaseSend(state, ask) : releaseDeliver(state, ask);
      case 'ROOM_DATES': return phase === 'SEND' ? datesSend(state, ask) : datesDeliver(state, ask);
      default: SB.fail('Rooms.answerAsk', 'not a room ask: ' + ask.kind);
    }
  }

  function payload(ask) { return ask.payload || {}; }

  function holdSend(state, ask) {
    var room = getRoom(state, ask.toId, 'Rooms.answerAsk'), p = payload(ask), r = SB.rng.stream(state, E.STREAM.ROOMS);
    if (typeof p.day !== 'number') SB.fail('Rooms.answerAsk', 'ROOM_HOLD needs payload.day');
    var w = waitFor(room), gate = holdGate(state, room, p.day, p.showId);
    var will = gate.ok ? 'YES' : 'NO';
    if (!p.inPerson && w.silent > 0 && r.chance(w.silent)) will = 'SILENT';
    return { days: sendDays(r, w, p.inPerson), will: will, counter: null };
  }

  function holdDeliver(state, ask) {
    var room = getRoom(state, ask.toId, 'Rooms.answerAsk'), p = payload(ask), records = [];
    var slots = { room: room.name, date: SB.time.date(p.day).d, dow: SB.time.fmt(p.day, 'dow'), curfew: SB.time.clock(room.curfew || 1380) };
    var willNo = ask.hid && ask.hid.will === 'NO';
    var gate = holdGate(state, room, p.day, p.showId);
    if (willNo || !gate.ok) {
      return { status: 'NO', text: gate.ok ? line(state, ownerPath(state, room, 'HOLD_NO'), slots) : gate.why, counter: null, records: records };
    }
    if (p.showId && !liveShow(state, p.showId)) return { status: 'NO', text: line(state, 'strings.refuse.INVALID'), counter: null, records: records };
    var c = cell(room, p.day);
    if (holdIndex(c, 'player', p.showId) >= 0) {
      var at = holdIndex(c, 'player', p.showId);
      return { status: 'YES', text: line(state, ownerPath(state, room, 'HOLD_YES'), slots), counter: null, records: records,
               hold: { rank: at + 1, expires: c.holds[at].expires } };
    }
    /* holding two rooms for one date: each owner may hear (mechanics 7.4) */
    var others = p.showId ? playerHolds(state, p.showId).filter(function (x) { return x.day === p.day && x.room.id !== room.id; }) : [];
    var r = SB.rng.stream(state, E.STREAM.ROOMS);
    var h = placeHold(state, room, p.day, 'player', p.showId || null, holdExpiry(state, room, p.day));
    records.push(rec(state, 'HOLD', { roomId: room.id, night: p.day, change: h.rank === 1 ? 'GRANTED' : 'SECOND' },
                     line(state, ownerPath(state, room, h.rank === 1 ? 'HOLD_YES' : 'HOLD_SECOND'), slots), p.showId || null));
    /* first in line but the room wants something first: it holds the night and says what it needs; the night is the
       player's the day they have it (firmUp), with no second message */
    if (h.rank === 1 && p.showId && state.shows && state.shows[p.showId] &&
        confirmNeeds(state, room, state.shows[p.showId]).some(function (n) { return !n.met; })) {
      records[0].text = line(state, 'people.holdUntil', slots) + ' ' + line(state, ownerPath(state, room, 'CONFIRM_NEEDS'), slots);
    }
    others.forEach(function (x) {
      if (r.chance(C.HOLD.twoRooms.p)) {
        records.push(adjustRel(state, room.id, C.HOLD.twoRooms.rel, 'TWO_ROOMS'));
        records.push(adjustRel(state, x.room.id, C.HOLD.twoRooms.rel, 'TWO_ROOMS'));
      }
    });
    return { status: 'YES', text: records[0].text, counter: null, records: records, hold: { rank: h.rank, expires: h.expires } };
  }

  function confirmSend(state, ask) {
    var p = payload(ask), show = state.shows && state.shows[p.showId], r = SB.rng.stream(state, E.STREAM.ROOMS);
    if (!show) SB.fail('Rooms.answerAsk', 'ROOM_CONFIRM for unknown show "' + p.showId + '"');
    var room = getRoom(state, show.roomId || ask.toId, 'Rooms.answerAsk'), w = waitFor(room);
    var c = cell(room, show.day), idx = holdIndex(c, 'player', show.id);
    var will = 'YES';
    if (idx !== 0) will = 'NO';
    else if (confirmNeeds(state, room, show).filter(function (n) { return !n.met && n.k !== 'DEPOSIT'; }).length) will = 'NO';
    if (!p.inPerson && w.silent > 0 && r.chance(w.silent)) will = 'SILENT';
    return { days: sendDays(r, w, p.inPerson), will: will, counter: null };
  }

  function confirmDeliver(state, ask) {
    var p = payload(ask), show = state.shows && state.shows[p.showId];
    if (!show) SB.fail('Rooms.answerAsk', 'ROOM_CONFIRM for unknown show "' + p.showId + '"');
    if (!liveShow(state, p.showId)) return { status: 'NO', text: line(state, 'strings.refuse.INVALID'), counter: null, records: [] };
    var res = confirm(state, p.showId);
    if (!res.ok) return { status: 'NO', text: res.why, counter: null, records: [], code: res.code };
    return { status: 'YES', text: res.records[0].text, counter: null, records: res.records };
  }

  function releaseSend(state, ask) {
    var p = payload(ask), b = getBooker(state, ask.toId, 'Rooms.answerAsk'), r = SB.rng.stream(state, E.STREAM.BOOKERS);
    var room = getRoom(state, p.roomId, 'Rooms.answerAsk'), c = cell(room, p.day), idx = holdIndex(c, ask.toId), w = C.WAIT.HOLDER;
    var will = 'NO';
    if (idx >= 0 && c.holds[idx].state !== 'CONFIRMED') {
      will = r.chance(0.2 + 0.6 * (typeof b.rel === 'number' ? b.rel : C.BOOKERS.relStart) / 100) ? 'YES' : 'NO';
    }
    if (!p.inPerson && w.silent > 0 && r.chance(w.silent)) will = 'SILENT';
    return { days: sendDays(r, w, p.inPerson), will: will, counter: null };
  }

  function releaseDeliver(state, ask) {
    var p = payload(ask), records = [];
    var room = getRoom(state, p.roomId, 'Rooms.answerAsk'), c = cell(room, p.day), idx = holdIndex(c, ask.toId);
    var slots = { room: room.name, date: SB.time.date(p.day).d, dow: SB.time.fmt(p.day, 'dow') };
    var yes = ask.hid && ask.hid.will === 'YES';
    if (!yes || idx < 0 || c.holds[idx].state === 'CONFIRMED' || (p.showId && !liveShow(state, p.showId))) {
      return { status: 'NO', text: line(state, bookerPath(state, ask.toId, 'RELEASE_NO'), slots), counter: null, records: records };
    }
    var h = c.holds[idx], o = otherShowById(state, h.showId);
    if (o) dropOther(state, o); else removeHold(room, p.day, idx);
    c = ensureCell(room, p.day);
    var mine = holdIndex(c, 'player', p.showId);
    if (mine < 0) {
      placeHold(state, room, p.day, 'player', p.showId || null, holdExpiry(state, room, p.day));
      mine = c.holds.length - 1;
    }
    if (mine > 0) c.holds.unshift(c.holds.splice(mine, 1)[0]);
    c.state = nightState(c);
    records.push(rec(state, 'HOLD', { roomId: room.id, night: p.day, change: 'WON' },
                     line(state, bookerPath(state, ask.toId, 'RELEASE_YES'), slots), p.showId || null));
    return { status: 'YES', text: records[0].text, counter: null, records: records, hold: { rank: 1, expires: c.holds[0].expires } };
  }

  /* ------------------------------------------------------------------ */
  /* after a show                                                        */
  /* ------------------------------------------------------------------ */

  function afterShow(state, show, outcome) {
    if (!show || !show.roomId) return [];
    var room = state.rooms && state.rooms[show.roomId];
    if (!room) return [];
    outcome = outcome || {};
    var r = SB.rng.stream(state, E.STREAM.ROOMS), d = 0, records = [], w = week(state);
    var incidents = outcome.incidents || [];
    var heads = outcome.heads || 0;
    if (room.kind === 'BAR' || room.kind === 'CLUB') {
      var takings = (outcome.barHeads || 0) * C.BAR_SPEND, good = C.BAR_GOOD_NIGHT * (room.cap || 80) / 80;
      var ratio = good > 0 ? takings / good : 0;
      if (ratio >= 1) d += U.lerp(C.OWNER.drank[0], C.OWNER.drank[1], U.clamp(ratio - 1, 0, 1));
      else if (isWeekend(show.day)) d += U.lerp(C.OWNER.thin[1], C.OWNER.thin[0], U.clamp(1 - ratio, 0, 1));
      if (show.slot === 'MATINEE' && room.kind === 'BAR') d += C.OWNER.kidsNoDrinks;
    }
    var ends = ((show.bill && show.bill.ends) || 0) + (outcome.lateMin || 0);
    var over = room.curfew && ends > room.curfew;
    if (!incidents.length && (outcome.run === undefined || outcome.run >= 1) && !over) d += C.OWNER.clean;
    d += C.OWNER.paid;
    if (over) d += C.OWNER.overCurfew;
    var addressOut = show.door && show.door.address === 'FULL' && C.CHANNELS.ADDRESS.kinds.indexOf(room.kind) >= 0;
    var byGen = outcome.byGen || [0, 0, 0];
    incidents.forEach(function (inc) {
      var size = U.clamp(Math.abs(inc.q || 0) / 20, 0, 1);
      if (inc.kind !== 'PA_FAIL') d += U.lerp(C.OWNER.trouble[1], C.OWNER.trouble[0], size);
      [0, 1, 2].forEach(function (g) {
        if (!(byGen[g] > 0) || !room.standing) return;
        var drop = r.range(C.STANDING.drop[0], C.STANDING.drop[1]) * (addressOut ? C.CHANNELS.ADDRESS.standing : 1);
        room.standing[g] = Math.round(U.clamp(room.standing[g] - drop, 0, 100));
      });
      room.incidents = room.incidents || [];
      room.incidents.push({ week: w, kind: inc.kind, showId: show.id });
      room.cleanSince = w;
      if (room.hid && inc.kind !== 'PA_FAIL') room.hid.pressure = U.clamp((room.hid.pressure || 0) + 5, 0, 100);   // SPEC?: complaints on record add 5 pressure each
    });
    if (show.tags && show.tags.indexOf('BENEFIT') >= 0 && show.benefitFor === room.id && room.hid) {
      room.hid.pressure = U.clamp((room.hid.pressure || 0) + C.ROOM_PRESSURE.benefit, 0, 100);
      if (SB.Legacy && typeof SB.Legacy.mark === 'function') {
        var m = SB.Legacy.mark(state, 'ROOM_KEPT', { roomId: room.id, showId: show.id });
        if (m) records.push(m);
      }
    }
    room.playerShows = (room.playerShows || 0) + 1;
    room.playerQ = room.playerQ || [];
    room.playerQ.push(typeof outcome.q === 'number' ? Math.round(outcome.q) : 0);
    if (room.playerQ.length > 20) room.playerQ.shift();
    if (d !== 0 || heads >= 0) records.unshift(adjustRel(state, room.id, U.round(d, 2), 'AFTER_SHOW'));
    /* B5: where the next show can start (this room's night about two weeks out, and a band that wrote) */
    if (state.shows && state.shows[show.id] === show) setNext(state, show).forEach(function (x) { records.push(x); });
    return records;
  }

  /* ------------------------------------------------------------------ */
  /* the day                                                             */
  /* ------------------------------------------------------------------ */

  function challengeDecision(state, room, day, h, bookerId) {
    var ev = null, list = SB.Content.events, i;
    if (Array.isArray(list)) for (i = 0; i < list.length; i++) if (list[i] && list[i].id === 'HOLD_CHALLENGED') ev = list[i];
    if (!ev) return null;
    var show = state.shows[h.showId];
    var bind = { show: h.showId, room: room.id, owner: room.ownerId || null, booker: bookerId };
    var ctx = { show: show, bind: bind, night: false };
    var slots = { room: room.name, owner: personName(state, room.ownerId), booker: personName(state, bookerId),
                  date: SB.time.date(day).d, dow: SB.time.fmt(day, 'dow'), daysOut: day - today(state),
                  city: (SB.Cities.pack(state) || {}).derived ? SB.Cities.pack(state).derived.index.name : '',
                  bookingName: state.player ? state.player.bookingName : '' };
    var r = rngT(state);
    function rd(t) { return (typeof t === 'string' && !SB.text.off) ? SB.text.render(t, slots, r) : ''; }
    /* SPEC?: the Decision shape has no place for the bound refs; `bind` is added so Director.resolve can apply the
     * option's effects (ROOM_HOLD CONFIRM / RELEASE) to the right show. */
    return {
      id: SB.util.newId(state, 'd'), kind: 'INTERRUPT', eventId: 'HOLD_CHALLENGED', showId: h.showId,
      day: today(state), half: 'DAY', at: null, tier: ev.tier || 'REAL', title: rd(ev.title), body: rd(ev.body), bind: bind,
      options: (ev.options || []).map(function (o) {
        var ok = o.needs ? SB.Effects.test(state, o.needs, ctx) : true;
        return { id: o.id, label: rd(o.label), likely: rd(o.likely), costs: SB.Effects.preview(state, o.effects || [], ctx),
                 enabled: !!ok, why: ok ? null : SB.Effects.why(state, o.needs, ctx) };
      })
    };
  }

  function daily(state, day) {
    if (typeof day !== 'number') SB.fail('Rooms.daily', 'day must be a number');
    var records = [], stops = [], rb = SB.rng.stream(state, E.STREAM.BOOKERS);
    roomIds(state).forEach(function (rid) {
      var room = state.rooms[rid];
      days(room).forEach(function (d) {
        var c = room.calendar[d], i, h, o, s;
        if (!c) return;
        if (d < day - 1 && c.state !== 'OWN') {
          /* the night has passed: nothing is held on it any more */
          var past = c.holds.filter(function (x) { return x.state === 'CONFIRMED'; });
          if (!past.length) { delete room.calendar[d]; return; }
        }
        for (i = c.holds.length - 1; i >= 0; i--) {
          h = c.holds[i];
          if (!h) continue;
          /* orphans: a hold whose show is gone */
          if (h.by === 'player') {
            s = h.showId && state.shows && state.shows[h.showId];
            if (!s || (s.status !== 'DRAFT' && s.status !== 'CONFIRMED' && !(s.status === 'PLAYED' && h.state === 'CONFIRMED')) ||
                (s.status === 'CONFIRMED' && h.state !== 'CONFIRMED' && (s.roomId !== room.id || s.day !== d))) {
              var first = i === 0;
              removeHold(room, d, i);
              records.push(rec(state, 'HOLD', { roomId: rid, night: d, change: 'RELEASED' }, '', h.showId || null));
              if (first) promoted(state, room, d, records);
              continue;
            }
          } else {
            o = otherShowById(state, h.showId);
            if (!o) {
              var f0 = i === 0;
              removeHold(room, d, i);
              if (f0) promoted(state, room, d, records);
              continue;
            }
          }
          /* challenges resolving */
          if (h.state === 'CHALLENGED' && h.challenge && h.challenge.until <= day) {
            if (h.by === 'player') {
              /* the player did not confirm in time: the hold goes to the challenger */
              var mine = removeHold(room, d, i);
              records.push(rec(state, 'HOLD', { roomId: rid, night: d, change: 'LOST' }, '', mine.showId));
              c = ensureCell(room, d);
              c.holds.push({ by: 'player', state: 'SOFT', since: day, expires: holdExpiry(state, room, d), showId: mine.showId });
              promoted(state, room, d, records);
              continue;
            }
            o = otherShowById(state, h.showId);
            if (o && rb.chance(C.BOOKERS.firmUp)) {
              h.state = 'CONFIRMED'; h.expires = null; delete h.challenge;
              o.status = 'CONFIRMED';
              playerLoses(state, room, d, records);
            } else {
              var mineIdx = holdIndex(c, 'player');
              if (o) dropOther(state, o); else removeHold(room, d, i);
              c = cell(room, d);
              if (mineIdx >= 0 && c && c.holds.length) {
                records.push(rec(state, 'HOLD', { roomId: rid, night: d, change: 'WON' }, '', c.holds[0].showId));
                promoted(state, room, d, records);
              }
            }
            continue;
          }
          /* holds lapsing */
          if (h.state === 'SOFT' && h.expires !== null && h.expires !== undefined && day > h.expires) {
            if (h.by === 'player') {
              var wasFirst = i === 0;
              removeHold(room, d, i);
              records.push(rec(state, 'HOLD', { roomId: rid, night: d, change: 'LAPSED' }, '', h.showId));
              if (wasFirst) promoted(state, room, d, records);
            }
            /* a booker's own holds firm up or go below (bookersDaily) */
          }
        }
      });
    });
    bookersDaily(state, day, records);
    lapseOffers(state, day);
    /* B1: a new game or an old save has no town week yet; the first day fills it. After that the week does (weekly). */
    if (!state.town || typeof state.town.filledTo !== 'number') fillTown(state, SB.time.week(day), day);
    lapseDeals(state, day);
    /* a yes is a yes: any held show that now has what its room asked for is booked */
    Object.keys(state.shows || {}).forEach(function (sid) { records.push.apply(records, firmUp(state, sid, day)); });
    challengesAgainstPlayer(state, day, records, stops);
    return { records: records, stops: stops };
  }

  /* Other bookers' holds firm up or are released on their day. */
  function bookersDaily(state, day, records) {
    (state.otherShows || []).slice().forEach(function (o) {
      if (o.status !== 'HELD' || !o.hid || o.hid.firmDay > day) return;
      var room = o.roomId && state.rooms[o.roomId];
      if (!room) { state.otherShows = state.otherShows.filter(function (x) { return x.id !== o.id; }); return; }
      var c = cell(room, o.day), idx = c ? holdIndex(c, o.bookerId, o.id) : -1;
      if (idx < 0) { state.otherShows = state.otherShows.filter(function (x) { return x.id !== o.id; }); return; }
      var h = c.holds[idx];
      if (h.state === 'CHALLENGED') return;                       // resolved by the challenge
      if (o.hid.firm && idx === 0 && nightState(c) !== 'CONFIRMED') {
        h.state = 'CONFIRMED'; h.expires = null;
        o.status = 'CONFIRMED';
        playerLoses(state, room, o.day, records);
      } else {
        dropOther(state, o);
        if (idx === 0) promoted(state, room, o.day, records);
      }
    });
  }

  /* SPEC?: the rate at which other bookers challenge the player is not in the spec. Chosen: a booker holding second
   * behind the player's soft first hold challenges with chance 0.04 a day. */
  var CHALLENGE_PER_DAY = 0.04;

  function challengesAgainstPlayer(state, day, records, stops) {
    var rb = SB.rng.stream(state, E.STREAM.BOOKERS);
    roomIds(state).forEach(function (rid) {
      var room = state.rooms[rid];
      days(room).forEach(function (d) {
        var c = room.calendar[d];
        if (!c || c.holds.length < 2 || d <= day) return;
        var first = c.holds[0], second = c.holds[1];
        if (first.by !== 'player' || first.state !== 'SOFT' || second.by === 'player') return;
        if (!state.bookers[second.by] || state.bookers[second.by].active === false) return;
        if (!rb.chance(CHALLENGE_PER_DAY)) return;
        var hours = (room.ownerRel || 0) >= C.CHALLENGE_HOURS.friendlyAt ? C.CHALLENGE_HOURS.friendly : C.CHALLENGE_HOURS.base;
        first.state = 'CHALLENGED';
        first.challenge = { by: second.by, until: day + Math.ceil(hours / 24) };
        records.push(rec(state, 'HOLD', { roomId: rid, night: d, change: 'CHALLENGED' },
                         line(state, bookerPath(state, second.by, 'CHALLENGE'), { room: room.name, date: SB.time.date(d).d }), first.showId));
        var dec = challengeDecision(state, room, d, first, second.by);
        if (dec) stops.push({ kind: 'DECISION', decision: dec });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* the week: other bookers, standing, closures and openings            */
  /* ------------------------------------------------------------------ */

  function pack(state) { return SB.Cities.pack(state); }

  function poisson(r, lambda) {
    if (!(lambda > 0)) return 0;
    var L = Math.exp(-Math.min(lambda, 30)), k = 0, p = 1;
    do { k++; p *= r.next(); } while (p > L && k < 50);
    return k - 1;
  }

  /* A night for a booker: the weekday nearest the target among its nights. */
  function nightNear(target, nights) {
    var best = target, bestD = 99, dd, d;
    if (!nights || !nights.length) return target;
    for (dd = -3; dd <= 3; dd++) {
      d = target + dd;
      if (nights.indexOf(SB.time.dow(d)) >= 0 && Math.abs(dd) < bestD) { best = d; bestD = Math.abs(dd); }
    }
    return best;
  }

  function placeBookerShows(state, records) {
    var rb = SB.rng.stream(state, E.STREAM.BOOKERS), w = week(state), start = (w + 1) * 7;
    Object.keys(state.bookers || {}).forEach(function (bid) {
      var b = state.bookers[bid];
      if (b.active === false) return;
      var lambda = (b.showsPerMonth || 0) * 12 / 52, n = poisson(rb, lambda), k;
      for (k = 0; k < n; k++) {
        var ahead = rb.int(C.BOOKERS.holdAhead[0], C.BOOKERS.holdAhead[1]);
        var day = nightNear(start + ahead, b.nights || [4, 5]);
        var homes = (b.homeRooms || []).filter(function (rid) { return state.rooms[rid] && state.rooms[rid].open; });
        if (!homes.length) homes = roomIds(state).filter(function (rid) { return state.rooms[rid].open && state.rooms[rid].zoneId === 'city'; });
        if (!homes.length) return;
        var rid = rb.pick(homes), room = state.rooms[rid], c = cell(room, day), ns = nightState(c);
        if (ns === 'OWN' || ns === 'CONFIRMED' || (c && c.holds.length >= maxHolds(room))) continue;
        if (c && holdIndex(c, bid) >= 0) continue;
        /* the bill: two to four free local bands in its genres */
        var pool = [];
        (b.genres || []).forEach(function (g) {
          SB.Bands.list(state, { local: true, active: true, genre: g, freeOn: day }).forEach(function (id) { if (pool.indexOf(id) < 0) pool.push(id); });
        });
        pool = rb.shuffle(pool).slice(0, rb.int(2, 4));
        var genres = [];
        pool.forEach(function (id) { var bd = state.bands[id]; if (bd && genres.indexOf(bd.genre) < 0) genres.push(bd.genre); });
        if (!genres.length) genres = (b.genres || []).slice(0, 1);
        var id = U.newId(state, 'o');
        /* SPEC?: other bookers' touring headliners are not generated as bands (that would fill the save with bands
         * nobody meets). A show has one with a chance from the booker's name; it carries `touring` and `tier`, which
         * is all Word and the crowd need. */
        var touring = rb.chance(U.clamp((b.name || 20) / 100, 0.1, 0.6));
        var tier = touring ? rb.int(1, 3) : Math.max(1, Math.min(3, Math.round((b.name || 20) / 25)));
        var room2 = state.rooms[rid];
        var ageList = room2.ages || ['ALL'];
        var o = { id: id, bookerId: bid, roomId: rid, zoneId: room2.zoneId || 'city', day: day, slot: 'EVENING', bands: pool,
                  genres: genres, ages: ageList[0], price: (C.DOOR && C.DOOR.def) || 7, status: 'HELD', heads: null, q: null,
                  tier: tier, touring: touring, hostScore: null,
                  hid: { firm: rb.chance(C.BOOKERS.firmUp), firmDay: today(state) + 7 + rb.int(1, C.BOOKERS.firmDays) } };
        var expires = o.hid.firmDay;
        placeHold(state, room2, day, bid, id, expires);
        state.otherShows = state.otherShows || [];
        state.otherShows.push(o);
      }
    });
    return records;
  }

  function peerShows(state) {
    var rb = SB.rng.stream(state, E.STREAM.BOOKERS), w = week(state), p = pack(state);
    (p.zones || []).forEach(function (z) {
      if (z.kind !== 'PEER') return;
      var day = (w + 2) * 7 + (rb.chance(0.5) ? 4 : 5);
      state.otherShows = state.otherShows || [];
      state.otherShows.push({ id: U.newId(state, 'o'), bookerId: null, roomId: null, zoneId: z.id, day: day, slot: 'EVENING',
                              bands: [], genres: [rb.pick(E.GENRES)], ages: 'ALL', price: 10, status: 'CONFIRMED',
                              heads: null, q: null, tier: rb.int(1, 3), touring: true, hostScore: null });
    });
  }

  function playOtherShows(state, records) {
    var w = week(state), end = (w + 1) * 7, rb = SB.rng.stream(state, E.STREAM.BOOKERS);
    (state.otherShows || []).forEach(function (o) {
      if (o.status === 'PLAYED' || o.day >= end) return;
      if (o.status === 'HELD') return;                    // never firmed up: dropped by daily
      o.status = 'PLAYED';
      if (!o.roomId) return;                              // a big night in a peer city: competition only
      var res = SB.Night.resolveOther(state, o) || {};
      var b = state.bookers[o.bookerId] || {}, pays = (b.style && typeof b.style.pays === 'number') ? b.style.pays : 0.7;
      o.heads = Math.max(0, Math.round(res.heads || 0));
      o.q = Math.round(U.clamp(res.q || 0, 0, 100));
      /* 7.14: their shows move Word with a host score drawn from style.pays */
      o.hostScore = U.round(U.clamp((pays - 0.6) * 2 + rb.normal(0, 0.25), -1, 1), 2);
      /* SPEC?: 7.14 says other bookers' shows wear the bands (band.plays); Bands has no function for it, so the
       * day is pushed here, inside Bands' own shape. */
      (o.bands || []).forEach(function (id) {
        var bd = state.bands && state.bands[id];
        if (bd) { bd.plays = bd.plays || []; if (bd.plays.indexOf(o.day) < 0) bd.plays.push(o.day); }
      });
      if (o.touring) {
        var sh = { id: o.id, day: o.day, roomId: o.roomId, zoneId: o.zoneId, requestId: null, tier: o.tier, touring: true, bookerId: o.bookerId };
        var hs = {}; hs._touring = o.hostScore;
        SB.Territory.afterShow(state, sh, hs, false).forEach(function (x) { records.push(x); });
      }
      var room = state.rooms[o.roomId];
      if (room && room.calendar && room.calendar[o.day]) {
        /* a played night stays on the calendar until daily clears passed days */
      }
    });
    /* trim: played shows twelve weeks gone (01-state 3) */
    state.otherShows = (state.otherShows || []).filter(function (o) { return !(o.status === 'PLAYED' && o.day < (w - 12) * 7); });
  }

  function monthEnds(w) { return SB.time.month(w * 7 + 6) !== SB.time.month(w * 7 + 13); }

  function standingAndOwners(state, records) {
    var w = week(state);
    roomIds(state).forEach(function (rid) {
      var room = state.rooms[rid];
      if (!room.open || !room.standing) return;
      if (w - (room.cleanSince || 0) >= C.STANDING.cleanWeeks) {
        room.standing = room.standing.map(function (s) { return Math.round(U.clamp(s + C.STANDING.cleanGain, 0, 100)); });
        room.cleanSince = w;
      }
    });
    if (!monthEnds(w)) return;
    /* a steady run of shows: the owner +1 a month, and steady good nights lower pressure */
    var recent = {};
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (s.status === 'PLAYED' && s.roomId && s.day >= (w - 4) * 7) {
        recent[s.roomId] = recent[s.roomId] || [];
        recent[s.roomId].push(s.result && typeof s.result.q === 'number' ? s.result.q : 50);
      }
    });
    Object.keys(recent).forEach(function (rid) {
      var room = state.rooms[rid];
      if (!room || !room.open) return;
      records.push(adjustRel(state, rid, C.OWNER.steadyPerMonth, 'STEADY'));
      if (room.hid && U.mean(recent[rid]) >= 60) room.hid.pressure = U.clamp((room.hid.pressure || 0) + C.ROOM_PRESSURE.steadyPerMonth, 0, 100);
    });
  }

  /* A band at trust 45 or more that has played a room for the player vouches for them there (7.14). */
  function vouches(state, records) {
    var vouched = {};
    Object.keys(state.bands || {}).forEach(function (bid) {
      var b = state.bands[bid];
      if (!b.shows || !b.shows.length) return;
      var t = SB.Bands.trust(state, bid);
      if (!t || t.value < 45) return;
      b.shows.forEach(function (sid) {
        var s = state.shows && state.shows[sid];
        if (s && s.status === 'PLAYED' && s.roomId) vouched[s.roomId] = true;
      });
    });
    Object.keys(vouched).forEach(function (rid) {
      var room = state.rooms[rid];
      if (room && (room.ownerRel || 0) < C.OWNER.vouched) records.push(adjustRel(state, rid, 0, 'VOUCH'));
    });
  }

  function closeRoom(state, room, why, records) {
    var w = week(state);
    room.open = false;
    room.closedWeek = w;
    room.closedWhy = why;
    days(room).forEach(function (d) {
      var c = room.calendar[d];
      c.holds.slice().forEach(function (h) {
        if (h.by === 'player') {
          var s = state.shows && state.shows[h.showId];
          if (s && (s.status === 'DRAFT' || s.status === 'CONFIRMED') && s.roomId === room.id) {
            var res = SB.Shows.cancel(state, h.showId, 'ROOM');
            (res && res.records || []).forEach(function (x) { records.push(x); });
          }
        } else {
          var o = otherShowById(state, h.showId);
          if (o) dropOther(state, o);
        }
      });
      if (room.calendar[d] && room.calendar[d].state !== 'OWN') delete room.calendar[d];
    });
    records.push(rec(state, 'NEWS', { k: 'ROOM_CLOSED', refs: { bandId: null, personId: room.ownerId || null, roomId: room.id, genre: null, showId: null } },
                     line(state, 'people.news.ROOM_CLOSED.' + why, { room: room.name, owner: personName(state, room.ownerId) })));
  }

  function closuresAndOpenings(state, records) {
    var w = week(state);
    if (w <= 0 || w % 13 !== 0) return;
    var r = SB.rng.stream(state, E.STREAM.ROOMS), closed = 0;
    roomIds(state).forEach(function (rid) {
      var room = state.rooms[rid];
      if (!room.open) return;
      var hid = room.hid || {};
      var leaseOut = room.kind === 'HOUSE' && typeof hid.leaseEnds === 'number' && w >= hid.leaseEnds;
      if (leaseOut || r.chance((hid.pressure || 0) / C.ROOM_CLOSE)) {
        var why = leaseOut ? (r.chance(0.5) ? 'RENT' : 'TIRED')
                           : r.pick(room.kind === 'HOUSE' ? ['RENT', 'SOLD', 'TIRED'] : (room.kind === 'DIY' ? ['RENT', 'MARSHAL', 'COMPLAINTS'] : ['SOLD', 'RENT', 'TIRED']));
        closeRoom(state, room, why, records);
        closed++;
      }
    });
    var p = C.ROOM_PRESSURE.newRoomsPerYear / 4 + (closed ? 0.25 : 0);
    if (!r.chance(p)) return;
    /* a kind the town is short of, against the room mix */
    var mix = C.CITY.ROOM_MIX, counts = {}, total = 0;
    roomIds(state).forEach(function (rid) { var x = state.rooms[rid]; if (x.open && x.zoneId === 'city') { counts[x.kind] = (counts[x.kind] || 0) + 1; total++; } });
    var best = null, bestGap = -1;
    Object.keys(mix).forEach(function (k) {
      if (k === 'BIG' || k === 'CLUB') return;
      var gap = mix[k] * Math.max(total, 1) - (counts[k] || 0);
      if (gap > bestGap) { bestGap = gap; best = k; }
    });
    var hoods = (pack(state).hoods || []).filter(function (h) { return !h.zone || h.zone === 'city'; });
    var hood = hoods.length ? r.pick(hoods).id : null;
    var rid2 = SB.WorldGen.room(state, { kind: best || 'HOUSE', zoneId: 'city', hood: hood });
    var nr = state.rooms && state.rooms[rid2];
    if (nr) {
      if (nr.open === undefined) nr.open = true;
      if (nr.openedWeek === null || nr.openedWeek === undefined) nr.openedWeek = w;
    }
    records.push(rec(state, 'NEWS', { k: 'ROOM_OPENED', refs: { bandId: null, personId: nr ? nr.ownerId || null : null, roomId: rid2, genre: null, showId: null } },
                     line(state, 'people.news.ROOM_OPENED', { room: nr ? nr.name : '', hood: hood || '' })));
  }

  function weekly(state) {
    var records = [];
    playOtherShows(state, records);
    placeBookerShows(state, records);
    peerShows(state);
    /* B1: the town's own week, after the bookers' draws: the weeks ahead are topped up to two or three venue shows */
    fillTown(state, week(state) + 1, (week(state) + 1) * 7);
    standingAndOwners(state, records);
    vouches(state, records);
    closuresAndOpenings(state, records);
    return records;
  }

  /* ------------------------------------------------------------------ */
  /* rooms and dates on the phone (spec 15 section 3)                    */
  /* ------------------------------------------------------------------ */
  /* The player texts a room about one or more nights (E.ASK.ROOM_DATES through Mail.ask, one message, C.MAIL.hours).
   * The room answers the next morning at the earliest with the nights it has open, the terms in dollars and what it
   * wants first; the answer is kept on the ask as ask.offer = { roomId, showId, open: [day], terms, needs: [{ k, text }],
   * until, status: 'OPEN' | 'TAKEN' | 'PASSED' | 'LAPSED' | 'DROPPED' | 'GONE', day }. TAKE books the night at once
   * (placeHold + confirm through firmUp) or, when the room wants something first, keeps it for the player and books it
   * the day they have it (firmUp from daily). Other bookers' nights are never offered. The old hold flow stays for
   * other bookers and old saves. */

  function vtext(state, key, slots) { return line(state, 'vet.rooms.' + key, slots); }
  function vno(state, code, key, slots) { var why = vtext(state, 'refuse.' + key, slots); return why ? U.no(code, why) : refuse(state, code); }
  function minLead() { return (C.VENUE && C.VENUE.minLead) || 6; }

  /* "Friday the 14th and Saturday the 15th" */
  function nights(list, joiner) {
    var d = (list || []).slice().sort(function (a, b) { return a - b; }).map(function (x) {
      return SB.time.fmt(x, 'dow') + ' the ' + SB.text.ordinal(SB.time.date(x).d);
    });
    if (d.length <= 1) return d.join('');
    return d.slice(0, -1).join(', ') + ' ' + (joiner || 'and') + ' ' + d[d.length - 1];
  }

  function hasCalendarRoom(room) { return !!room && ((C.VENUE && C.VENUE.CALENDAR) || []).indexOf(room.kind) >= 0; }
  function hasCalendar(state, roomId) { return hasCalendarRoom(getRoom(state, roomId, 'Rooms.hasCalendar')); }

  /* a night nobody else has: empty, or held only by this show of the player's */
  function nightFree(room, day, showId) {
    var c = cell(room, day);
    if (!c) return true;
    if (c.state === 'OWN') return false;
    return c.holds.every(function (h) { return h.by === 'player' && h.showId === showId; });
  }

  /* publicCalendar(state, roomId, from, to) -> [{ day, open, label }]: taken and open nights, whoever you are. A room
   * with no calendar (a house, a DIY space, a shop, outdoors) gives []: you text the person. */
  function publicCalendar(state, roomId, from, to) {
    var room = getRoom(state, roomId, 'Rooms.publicCalendar'), out = [], d, c, mine, open, span = (C.VENUE && C.VENUE.calendarDays) || 56;
    if (!hasCalendarRoom(room)) return out;
    if (typeof from !== 'number') from = today(state);
    if (typeof to !== 'number' || to >= from + span) to = from + span - 1;
    for (d = from; d <= to; d++) {
      c = cell(room, d);
      mine = !!c && c.holds.some(function (h) { return h.by === 'player'; });
      open = !c || nightState(c) === 'OPEN';
      out.push({ day: d, open: open, label: mine ? vtext(state, 'cal.YOURS') : (open ? vtext(state, 'cal.OPEN') : ((c && c.label) || vtext(state, 'cal.TAKEN'))), mine: mine });
    }
    return out;
  }

  function liveDateAsks(state, showId, roomId) {
    return Object.keys(state.asks || {}).map(function (k) { return state.asks[k]; }).filter(function (a) {
      return a.kind === 'ROOM_DATES' && a.showId === showId && (!roomId || a.toId === roomId);
    });
  }
  function openOffer(a, t) { return !!(a.offer && a.offer.status === 'OPEN' && a.offer.until >= t); }
  function waitingAsk(a) { return a.status === 'QUEUED' || a.status === 'SENT'; }
  function quietMessages(state, askId) {
    ((state.mail && state.mail.messages) || []).forEach(function (m) { if (m.refs && m.refs.askId === askId) m.needs = false; });
  }

  /* offers(state, showId) -> the rooms' answers for a show: [{ askId, roomId, room, open, nights, terms, needs, until, status }] */
  function offers(state, showId) {
    var t = today(state);
    return liveDateAsks(state, showId).filter(function (a) { return !!a.offer; }).map(function (a) {
      var o = a.offer, room = state.rooms[a.toId];
      return { askId: a.id, roomId: a.toId, room: room ? room.name : '', open: o.open.slice(), nights: nights(o.open, 'and'),
               terms: U.copy(o.terms), needs: U.copy(o.needs), until: o.until, status: o.status === 'OPEN' && o.until < t ? 'LAPSED' : o.status };
    });
  }

  function warningFor(state, room) {
    var w = week(state), fresh = (room.incidents || []).some(function (i) { return w - i.week < C.STANDING.cleanWeeks; });
    if (fresh) return vtext(state, 'warning.INCIDENTS');
    if (room.standing && room.standing.length && U.mean(room.standing) < 35) return vtext(state, 'warning.STANDING');
    return '';
  }

  /* askable(state, showId) -> the phone's room list: every open room in the show's town, with whether you can ask it */
  function askable(state, showId) {
    var show = showId && state.shows ? state.shows[showId] || null : null, zone = (show && show.zoneId) || 'city', t = today(state);
    return roomIds(state).filter(function (rid) { var r = state.rooms[rid]; return r.open && (r.zoneId || 'city') === zone; }).map(function (rid) {
      var room = state.rooms[rid], gate = holdGate(state, room, null), asks = show ? liveDateAsks(state, show.id, rid) : [], why = '', tm, hi;
      var waiting = asks.some(waitingAsk), offer = asks.filter(function (a) { return openOffer(a, t); })[0] || null;
      if (!gate.ok) {
        why = gate.code === 'RELATIONSHIP' ? '' : gate.why;
        if (!why) { hi = howIn(state, room); why = (hi.steps.filter(function (x) { return !x.met; })[0] || {}).text || refuse(state, gate.code).why; }
      } else if (waiting || offer) why = vtext(state, 'refuse.ASKED', { room: room.name });
      else if (show && (show.status !== 'DRAFT' || show.roomId)) why = vtext(state, 'refuse.BOOKED', { room: room.name });
      tm = terms(state, rid, show ? show.id : null);
      return { roomId: rid, name: room.name, kind: room.kind, cap: room.cap, costLine: tm.words || vtext(state, 'free'),
               contactName: personName(state, room.ownerId), hasCalendar: hasCalendarRoom(room),
               canAsk: gate.ok && !waiting && !offer && (!show || (show.status === 'DRAFT' && !show.roomId)), why: why, warning: warningFor(state, room),
               holding: !!(show && show.roomId === rid),
               asked: waiting ? 'WAITING' : (offer ? 'OFFER' : null), askId: offer ? offer.id : (asks.filter(waitingAsk)[0] || {}).id || null };
    }).sort(function (a, b) { return (b.canAsk - a.canAsk) || ((a.cap || 0) - (b.cap || 0)) || (a.roomId < b.roomId ? -1 : 1); });
  }

  /* askDates(state, roomId, { showId | requestId, days, anyway }) -> Result { askId, showId, records }
   * Asking a first room for a request's show makes the DRAFT show when there is none and marks the request answered
   * (REPLIED, reply-by 7 days later) at no extra cost. With neither showId nor requestId, a local show of the player's
   * own is made from the days (Shows.create { own, days }). */
  function askDates(state, roomId, opts) {
    var room = getRoom(state, roomId, 'Rooms.askDates'), show = null, q = null, days, k, r, earliest, g, mk;
    opts = opts || {};
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    if (!room.open) return vno(state, 'TAKEN', 'CLOSED', { room: room.name });
    if (opts.showId) {
      show = state.shows && state.shows[opts.showId];
      if (!show) SB.fail('Rooms.askDates', 'unknown show "' + opts.showId + '"');
      if (show.requestId && state.requests) q = state.requests[show.requestId] || null;
    } else if (opts.requestId) {
      q = state.requests && state.requests[opts.requestId];
      if (!q) SB.fail('Rooms.askDates', 'unknown request "' + opts.requestId + '"');
      for (k in (state.shows || {})) if (state.shows[k].requestId === q.id && liveShow(state, k)) show = state.shows[k];
    }
    if (show && !liveShow(state, show.id)) return refuse(state, 'LOCKED');
    if (show && (show.status !== 'DRAFT' || show.roomId)) return vno(state, 'ALREADY', 'BOOKED', { room: room.name });
    if (q && q.bandId && SB.Vet && SB.Vet.gate) { g = SB.Vet.gate(state, q.bandId, opts); if (!g.ok) return g; }
    days = Array.isArray(opts.days) && opts.days.length ? opts.days.slice() : (q ? (q.dates || []).slice() : (show ? (show.askDays || [show.day]).slice() : []));
    days = days.filter(function (d, i) { return typeof d === 'number' && d === Math.floor(d) && days.indexOf(d) === i; }).sort(function (a, b) { return a - b; });
    if (!days.length) return vno(state, 'INVALID', 'NO_DAYS', {});
    /* a show needs minLead days to come together; a band's own dates count from the day they wrote (their ask
     * already left the room for it), and the room has to be able to answer before the night */
    earliest = q ? Math.max(today(state) + 2, (typeof q.day === 'number' ? q.day : today(state)) + minLead()) : today(state) + minLead();
    if (days[0] < earliest) return vno(state, 'WINDOW', 'SOON', { days: Math.max(1, earliest - today(state)) });
    g = holdGate(state, room, null);
    if (!g.ok) return g;
    if (show && liveDateAsks(state, show.id, roomId).some(function (a) { return waitingAsk(a) || openOffer(a, today(state)); })) {
      return vno(state, 'ALREADY', 'ASKED', { room: room.name });
    }
    if (SB.Week && SB.Week.fits) { r = SB.Week.fits(state, C.MAIL.hours); if (r && r.ok === false) return r; }
    if (!show) {
      mk = q ? SB.Shows.create(state, { requestId: q.id }) : SB.Shows.create(state, { own: true, days: days });
      if (!mk || !mk.ok) return mk || refuse(state, 'INVALID');
      show = state.shows[mk.showId];
    }
    r = SB.Mail.ask(state, 'ROOM_DATES', roomId, { showId: show.id, days: days, anyway: !!opts.anyway });
    if (!r || r.ok === false) return r;
    if (q && SB.Mail.markAnswered) SB.Mail.markAnswered(state, q.id);
    return U.yes({ askId: r.askId, showId: show.id, records: r.records || [] });
  }

  function datesSend(state, ask) {
    var room = getRoom(state, ask.toId, 'Rooms.answerAsk'), p = payload(ask), r = SB.rng.stream(state, E.STREAM.ROOMS), w = waitFor(room), days;
    var floor = (C.VENUE && C.VENUE.minWaitDays) || 1;
    /* a night the public calendar shows open is answered the next morning */
    if (hasCalendarRoom(room) && (p.days || []).some(function (d) { return nightFree(room, d, p.showId); })) days = floor;
    else days = Math.max(floor, sendDays(r, w, false));
    return { days: days, will: 'YES', counter: null };
  }

  function datesDeliver(state, ask) {
    var room = getRoom(state, ask.toId, 'Rooms.answerAsk'), p = payload(ask), t = today(state), show = state.shows && state.shows[p.showId];
    var slots = { room: room.name, host: personName(state, room.ownerId) }, open, tm, needs;
    if (!show || !liveShow(state, show.id) || !room.open) { ask.offer = null; return { status: 'NO', text: vtext(state, 'none', slots), counter: null, records: [] }; }
    open = (p.days || []).filter(function (d) { return d > t && nightFree(room, d, show.id) && holdGate(state, room, d, show.id).ok; });
    if (!open.length) {
      ask.offer = null;
      return { status: 'NO', text: line(state, ownerPath(state, room, 'HOLD_NO'), slots) || vtext(state, 'none', slots), counter: null, records: [] };
    }
    tm = terms(state, room.id, show.id);
    needs = (tm.needs || []).filter(function (n) { return !n.met; }).map(function (n) { return { k: n.k, text: n.text }; });
    ask.offer = { roomId: room.id, showId: show.id, open: open, until: t + ((C.VENUE && C.VENUE.offerDays) || 3), status: 'OPEN', day: t,
                  terms: { rent: tm.rent, deposit: tm.deposit, soundFee: tm.soundFee, houseCosts: tm.houseCosts, split: tm.split, hostCut: tm.hostCut, words: tm.words },
                  needs: needs };
    slots.nights = nights(open, 'and');
    slots.terms = tm.words || vtext(state, 'free');
    slots.needs = needs.map(function (n) { return n.text; }).filter(Boolean).join(' and ');
    return { status: 'YES', text: vtext(state, 'offer', slots), counter: null, records: [], offer: U.copy(ask.offer) };
  }

  /* take(state, roomId, showId, day) -> Result { booked: true } | { held: true, needs }: TAKE THE 14TH, C.MAIL.hours */
  function take(state, roomId, showId, day) {
    var room = getRoom(state, roomId, 'Rooms.take'), show = state.shows && state.shows[showId], t = today(state), a, o, r, spent, records = [], mv, booked, slots, race, text, idx;
    if (!show) SB.fail('Rooms.take', 'unknown show "' + showId + '"');
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    slots = { room: room.name, night: typeof day === 'number' ? nights([day]) : '' };
    if (!liveShow(state, showId)) return refuse(state, 'LOCKED');
    if (show.status !== 'DRAFT') return vno(state, 'ALREADY', 'BOOKED', slots);
    a = liveDateAsks(state, showId, roomId).filter(function (x) { return openOffer(x, t) && x.offer.open.indexOf(day) >= 0; })[0];
    if (!a || !(day > t)) return vno(state, 'INVALID', 'NO_OFFER', slots);
    o = a.offer;
    if (SB.Week && SB.Week.fits) { r = SB.Week.fits(state, C.MAIL.hours); if (r && r.ok === false) return r; }
    /* rare: another booker who uses this room took the night while the offer sat */
    race = (C.VENUE && C.VENUE.raceP) > 0 && Object.keys(state.bookers || {}).some(function (bid) {
      var bk = state.bookers[bid]; return bk.active !== false && (bk.homeRooms || []).indexOf(roomId) >= 0;
    }) && SB.rng.stream(state, E.STREAM.BOOKERS).chance(C.VENUE.raceP);
    if (race || !nightFree(room, day, showId) || !holdGate(state, room, day, showId).ok) {
      o.open = o.open.filter(function (d) { return d !== day; });
      if (!o.open.length) { o.status = 'GONE'; quietMessages(state, a.id); }
      return U.no('TAKEN', vtext(state, 'gone', slots) || refuse(state, 'TAKEN').why);
    }
    if (SB.Week && SB.Week.spend) { spent = SB.Week.spend(state, C.MAIL.hours); if (spent && spent.ok === false) return spent; }
    /* the player's other holds for this show (the old flow) go quietly */
    playerHolds(state, showId).filter(function (x) { return !(x.room.id === roomId && x.day === day); })
      .sort(function (x, y) { return y.idx - x.idx; }).forEach(function (x) { removeHold(x.room, x.day, x.idx); });
    idx = holdIndex(cell(room, day), 'player', showId);
    if (idx < 0) placeHold(state, room, day, 'player', showId, day);
    else cell(room, day).holds[idx].expires = day;
    mv = SB.Shows.move(state, showId, { roomId: roomId, day: day, hold: { rank: 1, expires: day }, quiet: true });
    if (!mv || !mv.ok) {
      idx = holdIndex(cell(room, day), 'player', showId);
      if (idx >= 0) removeHold(room, day, idx);
      if (spent && spent.hours && SB.Week.refund) SB.Week.refund(state, spent.hours, spent.day);
      return mv || refuse(state, 'INVALID');
    }
    o.status = 'TAKEN'; o.took = day;
    quietMessages(state, a.id);
    /* taking one room's night lets the others go */
    liveDateAsks(state, showId).forEach(function (x) {
      if (x.id === a.id) return;
      if (waitingAsk(x) && SB.Mail && SB.Mail.withdraw) SB.Mail.withdraw(state, x.id, true);
      if (x.offer && x.offer.status === 'OPEN') { x.offer.status = 'DROPPED'; quietMessages(state, x.id); }
    });
    records = records.concat((spent && spent.records) || []);
    records = records.concat(firmUp(state, showId, t) || []);
    booked = show.status === 'CONFIRMED';
    text = vtext(state, booked ? 'took' : 'held', slots);
    records.push(rec(state, 'HOLD', { roomId: roomId, night: day, change: booked ? 'CONFIRMED' : 'GRANTED' }, text, showId));
    if (SB.Week && typeof SB.Week.log === 'function') SB.Week.log(state, records.filter(function (x) { return x && x.t === 'HOLD'; }));
    return U.yes({ booked: booked, held: !booked, needs: booked ? [] : confirmNeeds(state, room, show).filter(function (n) { return !n.met; }).map(function (n) { return { k: n.k, text: n.text }; }),
                   records: records, text: text });
  }

  /* passOffer(state, roomId, showId) -> Result: no to that room's nights; the other rooms' offers stand */
  function passOffer(state, roomId, showId) {
    var room = getRoom(state, roomId, 'Rooms.passOffer'), t = today(state), list;
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    list = liveDateAsks(state, showId, roomId).filter(function (x) { return openOffer(x, t); });
    if (!list.length) return vno(state, 'INVALID', 'NO_OFFER', { room: room.name, night: '' });
    list.forEach(function (x) { x.offer.status = 'PASSED'; quietMessages(state, x.id); });
    return U.yes({ records: [], text: vtext(state, 'passed', { room: room.name }) });
  }

  /* an offer stands C.VENUE.offerDays days */
  function lapseOffers(state, day) {
    Object.keys(state.asks || {}).forEach(function (k) {
      var a = state.asks[k];
      if (a.kind !== 'ROOM_DATES' || !a.offer || a.offer.status !== 'OPEN') return;
      if (a.offer.until < day || !liveShow(state, a.showId)) { a.offer.status = 'LAPSED'; quietMessages(state, a.id); }
    });
  }


  /* ------------------------------------------------------------------ */
  /* the next room up (round 3 B3)                                       */
  /* ------------------------------------------------------------------ */

  var FILL_SHARE = .5;       // move to config: a room wants to see you fill about this share of its own size
  var CLUB_SHOWS = 3;        // the club's track record, as confirmNeeds reads it (three shows at ABOUT or better)

  function nuText(state, k, slots) {
    var p = 'strings.nextUp.' + k;
    return SB.text.has(p) ? SB.text.label('nextUp.' + k, slots || {}) : '';
  }
  function stageWord(state, key) { var p = 'strings.nextUp.stage.' + key; return SB.text.has(p) ? SB.text.label('nextUp.stage.' + key, {}) : String(key).toLowerCase(); }
  function onHandMoney(state) { var m = state.money || {}; return Math.max(0, m.fund || 0) + Math.max(0, m.bank || 0); }

  /* The trust this room's hold gate asks for when no day is named (the same tests as holdGate), or null when it asks none. */
  function trustNeed(room) {
    var need = C.OWNER.stranger;
    if (room.kind === 'BAR' || room.kind === 'CLUB') need = Math.max(need, C.OWNER.weeknights);
    if ((room.kind === 'DIY' || room.kind === 'SHOP' || room.kind === 'OUTDOOR') && !(room.deposit > 0)) need = Math.max(need, C.OWNER.vouched);
    return need;
  }

  /* nextUp(state) -> null | { roomId, name, cap, who, ready, wants: [{ k, have, need, met, text, action }] }
   * The smallest room bigger than the biggest room the player has played that will not book them yet. k is FILL, SHOWS,
   * RENT or TRUST. FILL, SHOWS and RENT carry numbers (heads, shows, dollars); TRUST carries stage words only. ready is
   * the room's own gate (holdGate with no day, the deposit, a club's track record), so the card and the gate agree. */
  function nextUp(state) {
    var ids = roomIds(state), best = 0, bestRoom = null, bestHeads = 0, zone = 'city', cand = null, any = null, room, gate, wants = [], ready, who, slots, rv, need, d, have, i;
    ids.forEach(function (rid) {
      var r = state.rooms[rid];
      if ((r.playerShows || 0) > 0 && (r.cap || 0) >= best) { best = r.cap || 0; bestRoom = r; zone = r.zoneId || 'city'; }
    });
    if (!bestRoom) return null;
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (s.status === 'PLAYED' && s.result && typeof s.result.heads === 'number' && s.result.heads > bestHeads) bestHeads = Math.round(s.result.heads);
    });
    /* the bigger room, in the zone of the biggest room played; a first show at a feeder-zone house has none there, so the city is searched next */
    function pick(zoneId) {
      ids.forEach(function (rid) {
        var r = state.rooms[rid], g, shut;
        if (!r.open || (r.zoneId || 'city') !== zoneId || (r.cap || 0) <= best) return;
        g = holdGate(state, r, null);
        shut = !g.ok || (depositOf(r) > 0 && !SB.Money.canCover(state, depositOf(r)));
        if (shut && (!cand || (r.cap || 0) < (cand.room.cap || 0))) cand = { room: r, gate: g, id: rid };
        if (!any || (r.cap || 0) < (any.room.cap || 0)) any = { room: r, gate: g, id: rid };
      });
    }
    pick(zone);
    if (!cand && !any && zone !== 'city') { zone = 'city'; pick(zone); }
    if (!cand) cand = any;     // every bigger room would book you: the smallest of them, ready
    if (!cand) return null;
    room = cand.room; gate = cand.gate; who = personName(state, room.ownerId) || room.name;
    slots = { who: who, room: room.name, best: bestRoom.name };
    rv = typeof room.ownerRel === 'number' ? room.ownerRel : C.OWNER.start;
    /* trust, in words */
    need = trustNeed(room);
    if (rv < need) {
      /* the stage asked for is always above the one the player stands at: the gate's own stage, or the next one up when both fall in the same stage */
      var order = [E.STAGE.SOUR, E.STAGE.STRANGER, E.STAGE.WORKING, E.STAGE.TRUSTED, E.STAGE.ALLY], hk = stageOf(rv), hi = order.indexOf(hk),
          nk = order[Math.min(order.length - 1, Math.max(hi + 1, order.indexOf(stageOf(need))))];
      slots.have = stageWord(state, hk); slots.need = stageWord(state, nk);
      wants.push({ k: 'TRUST', have: slots.have, need: slots.need, met: false, text: nuText(state, 'TRUST.text', slots), action: nuText(state, 'TRUST.action', slots) });
    } else {
      wants.push({ k: 'TRUST', have: stageWord(state, stageOf(rv)), need: stageWord(state, stageOf(rv)), met: true, text: nuText(state, 'TRUST.done', slots), action: '' });
    }
    /* a club wants a record */
    if (room.kind === 'CLUB') {
      have = trackRecord(state); d = depositOf(room);
      slots.have = have; slots.need = CLUB_SHOWS;
      wants.push({ k: 'SHOWS', have: have, need: CLUB_SHOWS, met: have >= CLUB_SHOWS || (d > 0 && SB.Money.canCover(state, d)),
                   text: nuText(state, 'SHOWS.text', slots), action: nuText(state, 'SHOWS.action', slots) });
    }
    /* a deposit up front */
    d = depositOf(room);
    if (d > 0) {
      have = onHandMoney(state);
      slots.have = have; slots.need = d; slots.gap = Math.max(0, d - have);
      wants.push({ k: 'RENT', have: have, need: d, met: SB.Money.canCover(state, d), text: nuText(state, 'RENT.text', slots), action: nuText(state, 'RENT.action', slots) });
    }
    /* what the room likes to see: a crowd. The gate is trust; this is how trust is earned, so it is met once the gate opens. */
    need = Math.max(1, Math.round((room.cap || 0) * FILL_SHARE));
    slots.have = bestHeads; slots.need = need;
    wants.push({ k: 'FILL', have: bestHeads, need: need, met: bestHeads >= need || !!gate.ok, text: nuText(state, 'FILL.text', slots), action: nuText(state, 'FILL.action', slots) });
    ready = wants.every(function (x) { return x.met; });
    /* the order the card reads in */
    i = { FILL: 0, SHOWS: 1, RENT: 2, TRUST: 3 };
    wants.sort(function (a, b) { return i[a.k] - i[b.k]; });
    return { roomId: cand.id, name: room.name, cap: room.cap || 0, who: who, ready: ready, wants: wants };
  }

  /* ------------------------------------------------------------------ */
  /* the town's week (bigger moves B1)                                   */
  /* ------------------------------------------------------------------ */
  /* The user: "About 2 venues with shows Thu to Sat, plus a house show or two a month. Some empty nights stay empty."
   * state.town gains (each read with a default, so an old save loads):
   *   venues    [roomId, roomId]   the town's two show venues, picked once and again when one closes
   *   filledTo  week number        the last week the town's shows were placed for
   *   house     { key: 'y-m', want, n }   the month's house shows
   *   deals     [Deal]             what other bookers have put to the player (below)
   *   dealDay   day                the last night dealTonight looked
   *   next      { showId, roomId, day, requestId, took }   where the next show can start (B5, below)
   * The shows are ordinary OtherShows ({ ..., status: 'CONFIRMED', hid: null, headliner }) with a confirmed hold on
   * the room's calendar, so the crowd, the bands' wear and the calendars read them as they read any booker's show. */

  function townOf(state) { if (!state.town) state.town = {}; return state.town; }
  function inTown(room) { return !!room && (room.zoneId || 'city') === 'city'; }
  function walkingNow(state) { return !!(SB.Tutorial && typeof SB.Tutorial.walking === 'function' && SB.Tutorial.walking(state)); }
  function activeBookers(state) {
    return Object.keys(state.bookers || {}).filter(function (id) { return !!state.bookers[id] && state.bookers[id].active !== false; }).sort();
  }
  function idNum(id) { var n = parseInt(String(id).replace(/^\D+/, ''), 10); return n === n ? n : 0; }
  function bookerSay(state, key, slots) { return SB.text.off ? '' : SB.text.render(DEAL_SAY[key], slots || {}, null); }

  /* The rooms that could be a show venue, best first: one of each kind in the order of TOWN.kinds (a bar and a club,
   * then a hall or a DIY room), then the next of each. Inside a kind, the room more active bookers call home, then by id. */
  function venueRank(state) {
    var named = {}, byKind = {}, out = [], most = 0, pass;
    activeBookers(state).forEach(function (bid) {
      (state.bookers[bid].homeRooms || []).forEach(function (rid) { named[rid] = (named[rid] || 0) + 1; });
    });
    roomIds(state).forEach(function (rid) {
      var r = state.rooms[rid];
      if (!r.open || !inTown(r) || TOWN.kinds.indexOf(r.kind) < 0) return;
      (byKind[r.kind] = byKind[r.kind] || []).push(rid);
    });
    TOWN.kinds.forEach(function (k) {
      if (!byKind[k]) return;
      byKind[k].sort(function (a, b) { return ((named[b] || 0) - (named[a] || 0)) || (idNum(a) - idNum(b)) || (a < b ? -1 : 1); });
      most = Math.max(most, byKind[k].length);
    });
    for (pass = 0; pass < most; pass++) TOWN.kinds.forEach(function (k) { if (byKind[k] && byKind[k][pass]) out.push(byKind[k][pass]); });
    return out;
  }

  /* state.town.venues: kept while both are open, filled again from venueRank when one closes. */
  function ensureVenues(state) {
    var t = townOf(state), keep = (t.venues || []).filter(function (rid) { var r = state.rooms && state.rooms[rid]; return !!r && r.open && inTown(r); });
    if (keep.length < TOWN.venues) {
      venueRank(state).forEach(function (rid) { if (keep.length < TOWN.venues && keep.indexOf(rid) < 0) keep.push(rid); });
    }
    t.venues = keep;
    return keep;
  }

  /* The nights the player has a show coming: day -> true. While the first show is walked through, the nights its band
   * asked for count too, so the town does not land on the guided show before it is booked. */
  function playerNights(state) {
    var out = {}, walk = walkingNow(state);
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (liveShow(state, id) && typeof s.day === 'number' && (walk || s.status === 'CONFIRMED' || s.roomId)) out[s.day] = true;
    });
    if (walk) Object.keys(state.requests || {}).forEach(function (id) {
      var q = state.requests[id];
      if (q && (q.status === 'NEW' || q.status === 'REPLIED' || q.status === 'NEGOTIATING' || q.status === 'ACCEPTED')) (q.dates || []).forEach(function (d) { out[d] = true; });
    });
    return out;
  }

  /* A night at a room that is the player's to answer: offered by the room, asked about and not yet answered, put to
   * them by a booker, or the room's next night after a show. Nobody else is given it meanwhile. */
  function spokenFor(state, roomId, day) {
    var t = state.town || {}, asks = state.asks || {}, k, a;
    for (k in asks) {
      a = asks[k];
      if (!a || a.kind !== 'ROOM_DATES' || a.toId !== roomId) continue;
      if (a.offer && a.offer.status === 'OPEN' && (a.offer.open || []).indexOf(day) >= 0) return true;
      if (waitingAsk(a) && ((a.payload && a.payload.days) || []).indexOf(day) >= 0) return true;
    }
    if ((t.deals || []).some(function (d) { return d.status === 'OPEN' && d.kind === 'SPARE_NIGHT' && d.roomId === roomId && d.day === day; })) return true;
    return !!(t.next && !t.next.took && t.next.roomId === roomId && t.next.day === day);
  }

  function emptyNight(state, room, day) { return !!room && room.open && !cell(room, day) && !spokenFor(state, room.id, day); }

  /* Does this other show count as a show the town will have: booked, played, or held by a booker who will firm it up. */
  function countsToward(o) { return o.status === 'CONFIRMED' || o.status === 'PLAYED' || (o.status === 'HELD' && !!(o.hid && o.hid.firm)); }

  function headlinerOf(state, o) {
    var i, b;
    if (o.headliner) return o.headliner;
    for (i = (o.bands || []).length - 1; i >= 0; i--) { b = state.bands && state.bands[o.bands[i]]; if (b && b.name) return b.name; }
    return '';
  }

  /* A name for another booker's touring headliner, from the whole-name pools (content/bandNames.js) on the BOOKERS
   * stream. No band is added to the save: SB.WorldGen.touringBand cannot name one without making it. */
  function touringName(state, rb, genres) {
    var BN = SB.Content.bandNames, pools = (BN && BN.styles) || {}, lw = [], used = {}, pool, i, n, g;
    try { lw = (pack(state).derived && pack(state).derived.localWords) || []; } catch (e) { lw = []; }
    g = (genres || []).filter(function (x) { return pools[x] && pools[x].length; });
    pool = g.length ? pools[rb.pick(g)] : [];
    if (!pool.length) Object.keys(pools).sort().forEach(function (k) { pool = pool.concat(pools[k] || []); });
    if (!pool.length) return '';
    Object.keys(state.bands || {}).forEach(function (id) { used[SB.text.normName(state.bands[id].name)] = true; });
    Object.keys(state.rooms || {}).forEach(function (id) { used[SB.text.normName(state.rooms[id].name)] = true; });
    (state.otherShows || []).forEach(function (o) { if (o.headliner) used[SB.text.normName(o.headliner)] = true; });
    for (i = 0; i < 24; i++) {
      n = rb.pick(pool);
      if (n && !used[SB.text.normName(n)] && SB.text.nameOk(n, lw, 'band')) return n;
    }
    return '';
  }

  /* Every other show in a room carries a headliner: the touring band's name when it has one, else its last local.
   * A show from before this build (or one placeBookerShows just made) gets its name here. */
  function nameShows(state, rb) {
    (state.otherShows || []).forEach(function (o) {
      var b;
      if (!o || !o.roomId || o.headliner) return;
      b = state.bookers && state.bookers[o.bookerId];
      if (o.touring) o.headliner = touringName(state, rb, (b && b.genres) || o.genres || []);
      if (!o.headliner) o.headliner = headlinerOf(state, o);
    });
  }

  /* n free local bands for a booker's bill on a day: its own genres first, any free local in town when those run out.
   * The bigger draw goes last, so the last name on the bill is the one the show is known by. */
  function localsFor(state, rb, bid, day, n) {
    var b = (state.bookers && state.bookers[bid]) || {}, pool = [], rest = [], out, spared = [];
    /* on the guided walk the friend's named bands are spared, so a town show never takes one the walkthrough asks for */
    try { if (walkingNow(state) && typeof SB.Tutorial.named === 'function') spared = SB.Tutorial.named(state) || []; } catch (e) { spared = []; }
    function add(to, filter) {
      SB.Bands.list(state, filter).forEach(function (id) {
        var bd = state.bands[id];
        if (bd && !bd.isPlayer && spared.indexOf(id) < 0 && pool.indexOf(id) < 0 && rest.indexOf(id) < 0) to.push(id);
      });
    }
    (b.genres || []).forEach(function (g) { add(pool, { local: true, active: true, genre: g, freeOn: day }); });
    out = rb.shuffle(pool).slice(0, n);
    if (out.length < n) {
      add(rest, { local: true, active: true, zoneId: 'city', freeOn: day });
      out = out.concat(rb.shuffle(rest).slice(0, n - out.length));
    }
    return out.sort(function (x, y) {
      return ((state.bands[x].followers || 0) - (state.bands[y].followers || 0)) || (idNum(x) - idNum(y));
    });
  }

  /* One show of the town's, booked: an OtherShow with a confirmed hold. spec.touring false keeps it all local (a house). */
  function townShow(state, rb, bid, room, day, n, spec) {
    var b = state.bookers[bid], bands = localsFor(state, rb, bid, day, n), genres = [], name = '', touring, tier, id, c, ages = room.ages || ['ALL'];
    touring = spec && spec.touring === false ? false : rb.chance(U.clamp((b.name || 20) / 100, 0.1, 0.6));
    tier = touring ? rb.int(1, 3) : Math.max(1, Math.min(3, Math.round((b.name || 20) / 25)));
    if (touring) name = touringName(state, rb, b.genres || []);
    if (!bands.length && !name) return null;                // nobody to put on it
    bands.forEach(function (x) { var bd = state.bands[x]; if (bd && genres.indexOf(bd.genre) < 0) genres.push(bd.genre); });
    if (!genres.length) genres = (b.genres || []).slice(0, 1);
    id = U.newId(state, 'o');
    state.otherShows = state.otherShows || [];
    state.otherShows.push({ id: id, bookerId: bid, roomId: room.id, zoneId: room.zoneId || 'city', day: day, slot: 'EVENING', bands: bands,
                            genres: genres, ages: ages[0], price: (C.DOOR && C.DOOR.def) || 7, status: 'CONFIRMED', heads: null, q: null,
                            tier: tier, touring: touring, hostScore: null, hid: null, headliner: '' });
    c = state.otherShows[state.otherShows.length - 1];
    c.headliner = name || headlinerOf(state, c);
    c = ensureCell(room, day);
    c.holds.push({ by: bid, state: 'CONFIRMED', since: today(state), expires: null, showId: id });
    c.state = nightState(c);
    return id;
  }

  /* Who books a town show at a room: an active booker who calls it home, else the active booker with the biggest name. */
  function bookerFor(state, rb, room, kinds) {
    var all = activeBookers(state), home, best = null;
    if (kinds) {
      home = all.filter(function (id) { return kinds.indexOf(state.bookers[id].kind) >= 0; });
      /* no booker of that kind in this town: the smallest name stands in for the younger bookers */
      if (!home.length && all.length) home = [all.slice().sort(function (a, b) { return ((state.bookers[a].name || 0) - (state.bookers[b].name || 0)) || (a < b ? -1 : 1); })[0]];
      all = home;
    }
    home = all.filter(function (id) { return (state.bookers[id].homeRooms || []).indexOf(room.id) >= 0; });
    if (home.length) return home.length > 1 ? rb.pick(home) : home[0];
    if (kinds) return all.length > 1 ? rb.pick(all) : (all[0] || null);
    all.forEach(function (id) { if (best === null || (state.bookers[id].name || 0) > (state.bookers[best].name || 0)) best = id; });
    return best;
  }

  /* The two venues' Thursday to Saturday of one week: topped up to a target of TOWN.perWeek booked shows, Friday and
   * Saturday twice as likely as Thursday, one show a venue a night, never on a night that is the player's to answer,
   * and one of the six nights always left empty. */
  function fillWeek(state, w, rb, minDay) {
    var t = townOf(state), venues = (t.venues || []).filter(function (rid) { return state.rooms[rid] && state.rooms[rid].open; });
    var mine = playerNights(state), slots = [], have = 0, target, free, pref, pick, bid, guard = 0;
    if (!venues.length) return;
    venues.forEach(function (rid) {
      TOWN.dows.forEach(function (dow, i) { slots.push({ rid: rid, day: w * 7 + dow, wt: TOWN.dowWeight[i] || 1 }); });
    });
    (state.otherShows || []).forEach(function (o) {
      if (venues.indexOf(o.roomId) >= 0 && SB.time.week(o.day) === w && TOWN.dows.indexOf(SB.time.dow(o.day)) >= 0 && countsToward(o)) have++;
    });
    target = rb.int(TOWN.perWeek[0], TOWN.perWeek[1]);
    while (have < target && guard++ < 12) {
      /* some empty nights stay empty: a night with anything on it counts as taken */
      if (slots.filter(function (s) { return !!cell(state.rooms[s.rid], s.day); }).length >= slots.length - 1) break;
      free = slots.filter(function (s) { return s.day >= minDay && emptyNight(state, state.rooms[s.rid], s.day); });
      if (!free.length) break;
      /* a clash should come from a booking choice: the player's own night is left alone when the week has another */
      pref = free.filter(function (s) { return !mine[s.day]; });
      if (pref.length) free = pref;
      pick = rb.weighted(free, free.map(function (s) { return s.wt; }));
      bid = bookerFor(state, rb, state.rooms[pick.rid], null);
      if (!bid || !townShow(state, rb, bid, state.rooms[pick.rid], pick.day, rb.int(TOWN.locals[0], TOWN.locals[1]), null)) break;
      have++;
    }
  }

  function monthKey(day) { var d = SB.time.date(day); return d.y + '-' + d.m; }

  /* The rooms a house show may not use: the room of a show the player has live, and on the guided walk the first show's room. */
  function playerRooms(state) {
    var out = {}, g = null, sp = null, p;
    Object.keys(state.shows || {}).forEach(function (id) { if (liveShow(state, id) && state.shows[id].roomId) out[state.shows[id].roomId] = true; });
    if (walkingNow(state)) {
      try { g = typeof SB.Tutorial.showOf === 'function' ? SB.Tutorial.showOf(state) : null; } catch (e) { g = null; }
      if (g && g.roomId) out[g.roomId] = true;
      try { p = pack(state); (p.rooms || []).forEach(function (r) { if (r.start && !sp) sp = r.id; }); } catch (e2) { sp = null; }
      if (sp) roomIds(state).forEach(function (rid) { if (state.rooms[rid].packId === sp) out[rid] = true; });
    }
    return out;
  }

  /* A house show or two a month, on a Friday or Saturday, by one of the younger bookers, two or three locals. */
  function houseWeek(state, w, rb, minDay) {
    var t = townOf(state), days = [w * 7 + 4, w * 7 + 5].filter(function (d) { return d >= minDay; }), keys = [], by = {};
    if (!activeBookers(state).length) return;
    days.forEach(function (d) { var k = monthKey(d); if (!by[k]) { by[k] = []; keys.push(k); } by[k].push(d); });
    keys.forEach(function (key) {
      var have = 0, left = 0, ww, need, mine, order, not, i, j, rooms, room, bid;
      if (!t.house || t.house.key !== key) t.house = { key: key, want: rb.int(TOWN.housePerMonth[0], TOWN.housePerMonth[1]), n: 0 };
      /* house shows this month already, whoever booked them */
      (state.otherShows || []).forEach(function (o) {
        var r = o.roomId && state.rooms[o.roomId];
        if (r && r.kind === 'HOUSE' && inTown(r) && monthKey(o.day) === key && countsToward(o)) have++;
      });
      t.house.n = have;
      need = (t.house.want || 0) - have;
      if (need <= 0) return;
      /* weekends this month still has, this one included */
      for (ww = w; ww < w + 6; ww++) if (monthKey(ww * 7 + 4) === key || monthKey(ww * 7 + 5) === key) left++;
      if (need < left && !rb.chance(need / left)) return;
      mine = playerNights(state); not = playerRooms(state);
      order = rb.shuffle(by[key].slice());
      order.sort(function (a, b) { return (mine[a] ? 1 : 0) - (mine[b] ? 1 : 0); });
      for (i = 0; i < order.length; i++) {
        rooms = roomIds(state).filter(function (rid) {
          var r = state.rooms[rid];
          return r.kind === 'HOUSE' && inTown(r) && !not[rid] && emptyNight(state, r, order[i]);
        }).sort(function (a, b) { return idNum(a) - idNum(b); });
        rooms = rb.shuffle(rooms);
        for (j = 0; j < rooms.length; j++) {
          room = state.rooms[rooms[j]];
          bid = bookerFor(state, rb, room, ['KID', 'ANYWHERE']);
          if (bid && townShow(state, rb, bid, room, order[i], rb.int(2, 3), { touring: false })) { t.house.n = have + 1; return; }
        }
      }
    });
  }

  /* fillTown(state, fromWeek, minDay): place the town's shows for every week from fromWeek to TOWN.ahead weeks after it
   * that has none yet. minDay: no show before this day (today on a first fill). Draws on the BOOKERS stream. */
  function fillTown(state, fromWeek, minDay) {
    var t = townOf(state), rb = SB.rng.stream(state, E.STREAM.BOOKERS), w, first, last = fromWeek + TOWN.ahead;
    if (typeof minDay !== 'number') minDay = today(state);
    first = typeof t.filledTo === 'number' ? Math.max(fromWeek, t.filledTo + 1) : fromWeek;
    if (!activeBookers(state).length) { t.filledTo = Math.max(typeof t.filledTo === 'number' ? t.filledTo : last, last); return; }
    ensureVenues(state);
    nameShows(state, rb);
    for (w = first; w <= last; w++) { fillWeek(state, w, rb, minDay); houseWeek(state, w, rb, minDay); }
    if (typeof t.filledTo !== 'number' || t.filledTo < last) t.filledTo = last;
  }

  /* townWeek(state, fromDay, toDay) -> the shows in town by name, today to today + 13 unless told otherwise:
   *   [{ id, day, roomId, room, kind, bookerId, booker, headliner, bands: [{ id, name }], touring, status, played, heads }]
   * sorted by day. A booked or played show always; a held one only where otherShows would show it. heads only once
   * played. Reads only, draws nothing. */
  function townWeek(state, fromDay, toDay) {
    var t = today(state);
    if (typeof fromDay !== 'number') fromDay = t;
    if (typeof toDay !== 'number') toDay = fromDay + 13;
    return (state.otherShows || []).filter(function (o) {
      var room = o && o.roomId && state.rooms ? state.rooms[o.roomId] : null;
      if (!room || !inTown(room) || o.day < fromDay || o.day > toDay) return false;
      if (o.status === 'CONFIRMED' || o.status === 'PLAYED') return true;
      return o.status === 'HELD' && (room.ownerRel || 0) > C.OWNER.stranger;
    }).sort(function (a, b) { return (a.day - b.day) || (idNum(a.id) - idNum(b.id)); }).map(function (o) {
      var room = state.rooms[o.roomId], played = o.status === 'PLAYED';
      return { id: o.id, day: o.day, roomId: o.roomId, room: room.name || '', kind: room.kind, bookerId: o.bookerId || null,
               booker: o.bookerId ? personName(state, o.bookerId) : '', headliner: headlinerOf(state, o),
               bands: (o.bands || []).filter(function (id) { return !!(state.bands && state.bands[id]); }).map(function (id) { return { id: id, name: state.bands[id].name }; }),
               touring: !!o.touring, status: o.status, played: played, heads: played && typeof o.heads === 'number' ? o.heads : null };
    });
  }

  /* ------------------------------------------------------------------ */
  /* booking a night on the spot (a spare night, the next start)         */
  /* ------------------------------------------------------------------ */

  /* Would this room book the player on this night: the gate askDates uses (holdGate with no day), the weekend line
   * of the same gate, and a night nobody else has. exceptOtherId: a booker's own held show that is being handed over. */
  function wouldBook(state, room, day, exceptOtherId) {
    var c;
    if (!room || !room.open || typeof day !== 'number' || !(day > today(state))) return false;
    /* a booker who hands over a night vouches for you at their room, so the owner's feeling for a stranger does not shut
     * the offer (recheck A3: with it, almost no night ever passed this and the texts never came). The night still has to
     * be open and free, and what the room asks before it confirms is still asked (confirmNeeds). */
    c = cell(room, day);
    if (!c) return true;
    if (c.state === 'OWN') return false;
    return !!exceptOtherId && c.holds.length > 0 && c.holds.every(function (h) { return h.by !== 'player' && h.showId === exceptOtherId && h.state !== 'CONFIRMED'; });
  }

  /* bookNight(state, roomId, day, otherId) -> Result & { showId, booked, held, needs, text, records }
   * A show of the player's own on that night at that room, booked with the code take() books with: the hold, the move,
   * and firmUp. When the room wants something first the night is held for the player exactly as take() holds it. No
   * hours are spent: somebody else already did the asking. otherId: the booker's own held show, dropped on the way. */
  function bookNight(state, roomId, day, otherId) {
    var room = state.rooms && state.rooms[roomId], t = today(state), slots, mk, show, mv, o, idx, records = [], booked, text;
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    slots = { room: room ? room.name : '', night: typeof day === 'number' ? nights([day]) : '' };
    if (!room || !wouldBook(state, room, day, otherId || null)) return U.no('TAKEN', vtext(state, 'gone', slots) || refuse(state, 'TAKEN').why);
    mk = SB.Shows.create(state, { own: true, days: [day] });
    if (!mk || !mk.ok) return mk || refuse(state, 'INVALID');
    show = state.shows[mk.showId];
    o = otherId ? otherShowById(state, otherId) : null;
    if (o) dropOther(state, o);
    placeHold(state, room, day, 'player', show.id, day);
    mv = SB.Shows.move(state, show.id, { roomId: roomId, day: day, hold: { rank: 1, expires: day }, quiet: true });
    if (!mv || !mv.ok) {
      idx = holdIndex(cell(room, day), 'player', show.id);
      if (idx >= 0) removeHold(room, day, idx);
      if (SB.Shows.cancel) SB.Shows.cancel(state, show.id, 'PLAYER');
      return mv || refuse(state, 'INVALID');
    }
    records = records.concat(firmUp(state, show.id, t) || []);
    booked = show.status === 'CONFIRMED';
    text = vtext(state, booked ? 'took' : 'held', slots);
    records.push(rec(state, 'HOLD', { roomId: roomId, night: day, change: booked ? 'CONFIRMED' : 'GRANTED' }, text, show.id));
    if (SB.Week && typeof SB.Week.log === 'function') SB.Week.log(state, records.filter(function (x) { return x && x.t === 'HOLD'; }));
    return U.yes({ showId: show.id, booked: booked, held: !booked,
                   needs: booked ? [] : confirmNeeds(state, room, show).filter(function (n) { return !n.met; }).map(function (n) { return { k: n.k, text: n.text }; }),
                   text: text, records: records });
  }

  /* ------------------------------------------------------------------ */
  /* bookers you deal with (bigger moves B1)                             */
  /* ------------------------------------------------------------------ */
  /* The user: "They text you, hand over a night they aren't using, share a touring band, and sometimes clash with you
   * for a date." state.town.deals = [{ id, kind: 'SPARE_NIGHT' | 'SHARE_BAND' | 'CLASH', bookerId, roomId, day, showId,
   * otherId, made, until, status: 'OPEN' | 'TAKEN' | 'PASSED' | 'LAPSED', answer }]. One open at a time. showId is the
   * player's show (a CLASH; the show a taken spare night made), otherId the booker's show. */

  function dealsOf(state) { return (state.town && state.town.deals) || []; }
  function openDeal(d) { return !!d && d.status === 'OPEN'; }
  function metBooker(state, bid) { var p = state.people && state.people[bid]; return !!p && p.rel !== null && p.rel !== undefined; }

  function dealView(state, d) {
    var room = d.roomId && state.rooms ? state.rooms[d.roomId] : null, o = d.otherId ? otherShowById(state, d.otherId) : null;
    return { id: d.id, kind: d.kind, bookerId: d.bookerId, booker: personName(state, d.bookerId), roomId: d.roomId || null, room: room ? room.name || '' : '',
             day: typeof d.day === 'number' ? d.day : null, showId: d.showId || null, headliner: o ? headlinerOf(state, o) : '',
             until: d.until, options: (DEAL_OPTIONS[d.kind] || []).slice() };
  }

  /* deals(state) -> the OPEN deals as views */
  function deals(state) { return dealsOf(state).filter(openDeal).map(function (d) { return dealView(state, d); }); }

  function makeDeal(state, spec) {
    var t = townOf(state), td = today(state), d;
    d = { id: U.newId(state, 'dl'), kind: spec.kind, bookerId: spec.bookerId, roomId: spec.roomId || null, day: typeof spec.day === 'number' ? spec.day : null,
          showId: spec.showId || null, otherId: spec.otherId || null, made: td, until: td + DEAL.days, status: 'OPEN', answer: null };
    t.deals = (t.deals || []).concat([d]);
    if (t.deals.length > 40) t.deals = t.deals.slice(t.deals.length - 40);
    return d;
  }

  function showTonight(state) {
    var td = today(state);
    return Object.keys(state.shows || {}).some(function (id) {
      var s = state.shows[id];
      return !!s && s.day === td && (s.status === 'CONFIRMED' || s.status === 'PLAYED');
    });
  }

  /* No deal is made while the first show is walked through, before a show has been played, on a show night, or while
   * one is open; and (unless skipGap) inside DEAL.gap days of the last one. */
  function dealBlocked(state, skipGap) {
    var list = dealsOf(state), td = today(state), last = null;
    if (state.clock && state.clock.phase === 'OVER') return true;
    if (walkingNow(state)) return true;
    if (!((state.player && state.player.showsPlayed) > 0)) return true;
    if (list.some(openDeal)) return true;
    if (showTonight(state)) return true;
    if (!skipGap) {
      list.forEach(function (d) { if (typeof d.made === 'number' && (last === null || d.made > last)) last = d.made; });
      if (last !== null && td - last < DEAL.gap) return true;
    }
    return false;
  }

  /* The player's booked show at least four days out that shares its night with a town show in another room. */
  function clashSpec(state) {
    var td = today(state), list = dealsOf(state), found = null;
    Object.keys(state.shows || {}).sort(function (a, b) { return (state.shows[a].day - state.shows[b].day) || (idNum(a) - idNum(b)); }).forEach(function (sid) {
      var s = state.shows[sid];
      if (found || s.status !== 'CONFIRMED' || !s.roomId || !(s.day - td >= 4)) return;
      (state.otherShows || []).forEach(function (o) {
        var room = o.roomId && state.rooms[o.roomId];
        if (found || o.status !== 'CONFIRMED' || o.day !== s.day || !room || !inTown(room) || o.roomId === s.roomId) return;
        if ((o.zoneId || 'city') !== (s.zoneId || 'city')) return;
        if (!o.bookerId || !state.bookers || !state.bookers[o.bookerId] || state.bookers[o.bookerId].active === false) return;
        if (list.some(function (d) { return d.kind === 'CLASH' && d.showId === s.id && d.otherId === o.id; })) return;
        found = { kind: 'CLASH', bookerId: o.bookerId, roomId: o.roomId, day: o.day, showId: s.id, otherId: o.id };
      });
    });
    return found;
  }

  /* A night a booker is not using: a held show of theirs they will not firm up, else an empty Thursday to Saturday
   * 10 to 21 days out at a room of theirs. Only in a room that would book the player. bookerId null: any met booker. */
  function spareSpec(state, rb, bookerId) {
    var td = today(state), mine = playerNights(state), held = [], empty = [];
    var ids = bookerId ? [bookerId] : activeBookers(state).filter(function (id) { return metBooker(state, id); });
    ids.forEach(function (bid) {
      var b = state.bookers && state.bookers[bid];
      if (!b || b.active === false) return;
      (state.otherShows || []).forEach(function (o) {
        var room = o.roomId && state.rooms[o.roomId];
        if (o.bookerId !== bid || o.status !== 'HELD' || !o.hid || o.hid.firm !== false || !room || mine[o.day]) return;
        if (o.day - td < minLead() + DEAL.days || !wouldBook(state, room, o.day, o.id)) return;
        held.push({ kind: 'SPARE_NIGHT', bookerId: bid, roomId: room.id, day: o.day, otherId: o.id });
      });
      (b.homeRooms || []).forEach(function (rid) {
        var room = state.rooms[rid], d;
        if (!room || !room.open) return;
        for (d = td + 10; d <= td + 21; d++) {
          if (TOWN.dows.indexOf(SB.time.dow(d)) < 0 || mine[d] || !emptyNight(state, room, d) || !wouldBook(state, room, d, null)) continue;
          empty.push({ kind: 'SPARE_NIGHT', bookerId: bid, roomId: rid, day: d, otherId: null });
        }
      });
    });
    if (held.length) return held.sort(function (a, b) { return (a.day - b.day) || (idNum(a.otherId) - idNum(b.otherId)); })[0];
    return empty.length ? rb.pick(empty) : null;
  }

  function shareSpec(state, rb) {
    var ids = activeBookers(state).filter(function (id) { return metBooker(state, id) && bookerRel(state, id).value >= DEAL.shareAt; });
    return ids.length ? { kind: 'SHARE_BAND', bookerId: ids.length > 1 ? rb.pick(ids) : ids[0] } : null;
  }

  /* dealTonight(state) -> a deal view or null. Called once an evening; it makes at most one new deal a night. A clash
   * comes first; otherwise, with DEAL.chance, a spare night or a shared band from a booker the player has met. */
  function dealTonight(state) {
    var t = townOf(state), td = today(state), rb, spec, spare, share;
    if (t.dealDay === td || dealBlocked(state, false)) return null;
    t.dealDay = td;
    spec = clashSpec(state);
    if (!spec) {
      rb = SB.rng.stream(state, E.STREAM.BOOKERS);
      if (!rb.chance(DEAL.chance)) return null;
      spare = spareSpec(state, rb, null); share = shareSpec(state, rb);
      spec = spare && share ? (rb.chance(0.5) ? spare : share) : (spare || share);
    }
    return spec ? dealView(state, makeDeal(state, spec)) : null;
  }

  /* spareFrom(state, bookerId) -> a SPARE_NIGHT deal view from that booker, made now, or null. For the night the
   * player goes to that booker's show: the same rules without the chance roll and the gap, and being there is meeting. */
  function spareFrom(state, bookerId) {
    var spec;
    if (!state.bookers || !state.bookers[bookerId] || state.bookers[bookerId].active === false || dealBlocked(state, true)) return null;
    spec = spareSpec(state, SB.rng.stream(state, E.STREAM.BOOKERS), bookerId);
    return spec ? dealView(state, makeDeal(state, spec)) : null;
  }

  /* Their show goes to another night at the same room: its hold moves with it. */
  function moveOther(state, o, day) {
    var room = state.rooms[o.roomId], c = cell(room, o.day), i;
    if (c) {
      for (i = c.holds.length - 1; i >= 0; i--) if (c.holds[i].showId === o.id) c.holds.splice(i, 1);
      tidyNight(room, o.day);
    }
    o.day = day;
    c = ensureCell(room, day);
    c.holds.push({ by: o.bookerId, state: 'CONFIRMED', since: today(state), expires: null, showId: o.id });
    c.state = nightState(c);
  }

  /* The nearest free Thursday to Saturday at their room within a week of the night, later first on a tie; or null. */
  function moveNight(state, o) {
    var room = state.rooms[o.roomId], td = today(state), mine = playerNights(state), best = null, k, d, s;
    if (!room || !room.open) return null;
    for (k = 1; k <= 7 && best === null; k++) {
      for (s = 1; s >= -1 && best === null; s -= 2) {
        d = o.day + s * k;
        if (d > td && TOWN.dows.indexOf(SB.time.dow(d)) >= 0 && !mine[d] && emptyNight(state, room, d)) best = d;
      }
    }
    return best;
  }

  /* answerDeal(state, dealId, optionId) -> Result & { records, text, showId }
   * SPARE_NIGHT: TAKE books a show of the player's own on that night (showId), PASS closes it.
   * SHARE_BAND:  TAKE brings a touring band's request in tonight (requestId) and counts one owed to the booker, PASS.
   * CLASH:       ASK_MOVE (moved: true | false), SHARE (each other's flyer at the door), LEAVE. */
  function answerDeal(state, dealId, optionId) {
    var d = dealsOf(state).filter(function (x) { return x.id === dealId; })[0], records = [], slots, res, show, o, rv, to, mods, b;
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    if (!d || d.status !== 'OPEN' || (DEAL_OPTIONS[d.kind] || []).indexOf(optionId) < 0) return U.no('INVALID', bookerSay(state, 'CLOSED'));
    slots = { booker: personName(state, d.bookerId), room: (d.roomId && state.rooms[d.roomId] && state.rooms[d.roomId].name) || '',
              night: typeof d.day === 'number' ? nights([d.day]) : '' };
    b = state.bookers && state.bookers[d.bookerId];
    function close(status, key, extra) {
      var out = { records: records, text: key ? bookerSay(state, key, slots) : '', showId: d.showId || null }, k;
      d.status = status; d.answer = optionId;
      for (k in (extra || {})) out[k] = extra[k];
      /* the hold records of a taken night are already in the week's log (bookNight) */
      if (SB.Week && typeof SB.Week.log === 'function') SB.Week.log(state, records.filter(function (x) { return x && x.t !== 'HOLD'; }));
      return U.yes(out);
    }
    if (d.kind === 'SPARE_NIGHT') {
      if (optionId === 'PASS') return close('PASSED', 'SPARE_PASS');
      res = bookNight(state, d.roomId, d.day, d.otherId);
      if (!res.ok) { if (res.code === 'TAKEN') { d.status = 'LAPSED'; d.answer = optionId; } return res; }
      d.showId = res.showId;
      records = res.records || [];
      if (b) records.push(adjustBookerRel(state, d.bookerId, 2, 'DEAL'));
      return close('TAKEN', null, { text: res.text, showId: res.showId, booked: res.booked, held: res.held, needs: res.needs });
    }
    if (d.kind === 'SHARE_BAND') {
      if (optionId === 'PASS') return close('PASSED', 'SHARE_PASS');
      res = SB.Requests.create(state, { kind: 'REFERRAL', referrerId: d.bookerId, lead: [12, 24] }) || {};
      records = (res.records || []).slice();
      if (!res.requestId) return close('TAKEN', 'SHARE_NONE', { requestId: null });
      if (b) b.owed = (b.owed || 0) + 1;
      return close('TAKEN', 'SHARE_TAKE', { requestId: res.requestId });
    }
    /* CLASH */
    show = d.showId && state.shows ? state.shows[d.showId] : null;
    o = d.otherId ? otherShowById(state, d.otherId) : null;
    if (!show || !liveShow(state, show.id) || !o || o.day !== show.day) { d.status = 'LAPSED'; return U.no('INVALID', bookerSay(state, 'CLOSED')); }
    if (optionId === 'LEAVE') return close('PASSED', 'CLASH_LEAVE');
    if (optionId === 'SHARE') {
      /* each show has the other's flyer at the door: a few more people, the way the SHOW_MOD effect sets headsMul */
      mods = show.night && show.night.mods && typeof show.night.mods === 'object' ? show.night.mods : (show.mods = show.mods || {});
      mods.headsMul = (typeof mods.headsMul === 'number' ? mods.headsMul : 1) * DEAL.shareMul;
      if (b) records.push(adjustBookerRel(state, d.bookerId, 3, 'DEAL'));
      return close('TAKEN', 'CLASH_SHARE');
    }
    /* ASK_MOVE: they move only if they like the player well enough, and asking costs a little either way */
    rv = b ? bookerRel(state, d.bookerId).value : 0;
    to = rv >= DEAL.moveAt ? moveNight(state, o) : null;
    if (to === null) {
      if (b) records.push(adjustBookerRel(state, d.bookerId, -1, 'DEAL'));
      return close('TAKEN', 'CLASH_KEPT', { moved: false });
    }
    moveOther(state, o, to);
    d.movedTo = to;
    slots.night = nights([to]);
    if (b) records.push(adjustBookerRel(state, d.bookerId, -2, 'DEAL'));
    return close('TAKEN', 'CLASH_MOVED', { moved: true, day: to });
  }

  /* An open deal lapses DEAL.days days after it was made, or when what it was about is gone. No penalty. */
  function lapseDeals(state, day) {
    dealsOf(state).forEach(function (d) {
      var s, o;
      if (!openDeal(d)) return;
      if (typeof d.until !== 'number' || day >= d.until) { d.status = 'LAPSED'; return; }
      if (d.kind === 'SPARE_NIGHT' && d.day <= day) d.status = 'LAPSED';
      if (d.kind === 'CLASH') {
        s = state.shows && state.shows[d.showId]; o = otherShowById(state, d.otherId);
        if (!s || s.status !== 'CONFIRMED' || !o || o.day !== s.day) d.status = 'LAPSED';
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* the next start (bigger moves B5)                                    */
  /* ------------------------------------------------------------------ */
  /* The user: show 2 "about two weeks after show 1". After a show of the player's is played, state.town.next =
   * { showId, roomId, day, requestId, took }: the room's first free Thursday to Saturday NEXT_GAP days on (when it
   * would have the player back), and a band that wrote. took is the show TAKE THAT NIGHT made. */

  function openRequests(state) {
    var ids = SB.Requests && typeof SB.Requests.list === 'function' ? SB.Requests.list(state, { open: true }) : [];
    return Array.isArray(ids) ? ids : [];
  }

  /* The room's next night for the player after a show on `after`: the first free one in the window, else the nearest
   * free one from the minimum lead to 21 days after, else null. */
  function nextNight(state, room, after) {
    var mine = playerNights(state), d, best = null, bestGap = 99, gap;
    function ok(x) {
      return TOWN.dows.indexOf(SB.time.dow(x)) >= 0 && !mine[x] && nightFree(room, x, null) && !spokenFor(state, room.id, x) && holdGate(state, room, x).ok;
    }
    if (!room || !room.open || !holdGate(state, room, null).ok) return null;
    for (d = after + NEXT_GAP[0]; d <= after + NEXT_GAP[1]; d++) if (d > today(state) && ok(d)) return d;
    for (d = after + minLead(); d <= after + 21; d++) {
      if (d <= today(state) || !ok(d)) continue;
      gap = d < after + NEXT_GAP[0] ? after + NEXT_GAP[0] - d : d - (after + NEXT_GAP[1]);
      if (gap < bestGap) { bestGap = gap; best = d; }
    }
    return best;
  }

  function setNext(state, show) {
    var t = townOf(state), room = state.rooms && state.rooms[show.roomId], first = !((state.player && state.player.showsPlayed) > 0);
    var td = today(state), open = openRequests(state), rid = null, lo = show.day + 10, hi = show.day + 18, walk, res, busy, records = [];
    function inWindow(id) { var q = state.requests[id]; return !!q && (q.dates || []).some(function (d) { return d >= lo && d <= hi; }); }
    if (first) {
      /* the band that wrote while show 1 was being booked, when it is still open and asks for a night in the window */
      walk = state.director && typeof state.director.walkRequest === 'string' ? state.director.walkRequest : null;
      if (walk && open.indexOf(walk) >= 0 && inWindow(walk)) rid = walk;
      if (!rid) rid = open.filter(inWindow).sort(function (a, b) { return idNum(b) - idNum(a); })[0] || null;
      /* a show of the player's already coming in that window is the next one: nobody needs to write */
      busy = Object.keys(state.shows || {}).some(function (id) { var s = state.shows[id]; return id !== show.id && liveShow(state, id) && s.day >= lo && s.day <= hi; });
      if (!rid && !busy && SB.Requests && typeof SB.Requests.create === 'function') {
        res = SB.Requests.create(state, { kind: 'COLD', template: 'CAREFUL', lead: NEXT_GAP.slice() }) || {};
        rid = typeof res.requestId === 'string' ? res.requestId : null;
        if (rid && Array.isArray(res.records)) records = res.records;
      }
    } else {
      /* later shows: the newest open request with a date still ahead */
      rid = open.filter(function (id) { var q = state.requests[id]; return !!q && (q.dates || []).some(function (d) { return d > td; }); })
                .sort(function (a, b) { return ((state.requests[b].day || 0) - (state.requests[a].day || 0)) || (idNum(b) - idNum(a)); })[0] || null;
    }
    t.next = { showId: show.id, roomId: show.roomId, day: null, requestId: rid, took: null };
    t.next.day = room ? nextNight(state, room, show.day) : null;
    return records;
  }

  /* nextStarts(state, showId) -> { night: { roomId, room, day } | null, band: { requestId, bandId, band, day } | null }
   * Reads only: the night only while it is still free and the room would still book it, the band only while its
   * request is still open with a night ahead. */
  function nextStarts(state, showId) {
    var n = state.town && state.town.next, out = { night: null, band: null }, td = today(state), room, q, b, d;
    if (!n || (showId && n.showId !== showId)) return out;
    room = n.roomId && state.rooms ? state.rooms[n.roomId] : null;
    if (!n.took && typeof n.day === 'number' && room && room.open && n.day > td && nightFree(room, n.day, null) && holdGate(state, room, n.day).ok) {
      out.night = { roomId: n.roomId, room: room.name || '', day: n.day };
    }
    q = n.requestId && state.requests ? state.requests[n.requestId] : null;
    if (q && openRequests(state).indexOf(q.id) >= 0) {
      d = (q.dates || []).filter(function (x) { return x > td; })[0];
      b = state.bands && state.bands[q.bandId];
      if (typeof d === 'number') out.band = { requestId: q.id, bandId: q.bandId || null, band: b ? b.name : '', day: d };
    }
    return out;
  }

  /* takeNext(state, showId) -> Result & { showId, booked, held, needs, text, records }: TAKE THAT NIGHT. A show of the
   * player's own at that room on that night, booked on the spot. A second press is refused ALREADY. */
  function takeNext(state, showId) {
    var n = state.town && state.town.next, res;
    if (state.clock && state.clock.phase === 'OVER') return refuse(state, 'OVER');
    if (!n || (showId && n.showId !== showId)) return U.no('INVALID', bookerSay(state, 'NEXT_NONE'));
    if (n.took) return U.no('ALREADY', bookerSay(state, 'NEXT_ALREADY'));
    if (typeof n.day !== 'number') return U.no('INVALID', bookerSay(state, 'NEXT_NONE'));
    res = bookNight(state, n.roomId, n.day, null);
    if (!res.ok) return res;
    n.took = res.showId;
    return res;
  }

  return {
    get: get, list: list, card: card, calendar: calendar, facts: facts, howIn: function (state, roomId) { return howIn(state, getRoom(state, roomId, 'Rooms.howIn')); }, terms: terms, answerAsk: answerAsk, confirm: confirm, firmUp: firmUp,
    release: release, challenge: challenge, rel: rel, adjustRel: adjustRel, otherShows: otherShows, bookers: bookers,
    bookerRel: bookerRel, adjustBookerRel: adjustBookerRel, afterShow: afterShow, daily: daily, weekly: weekly,
    /* internal outside the manifest: security and event insurance (Shows, Money, Night read them) */
    crewRules: crewRules, insuranceCost: insuranceCost, insuranceBought: insuranceBought, securityRequired: securityRequired,
    /* spec 15 section 3: asking rooms about dates on the phone */
    askDates: askDates, take: take, passOffer: passOffer, offers: offers, hasCalendar: hasCalendar, publicCalendar: publicCalendar,
    askable: askable, nights: nights,
    /* round 3: what the next room up wants */
    nextUp: nextUp,
    /* bigger moves B1: the town's week by name, and the bookers the player deals with */
    townWeek: townWeek, dealTonight: dealTonight, spareFrom: spareFrom, deals: deals, answerDeal: answerDeal,
    /* bigger moves B5: where the next show can start */
    nextStarts: nextStarts, takeNext: takeNext
  };
});
