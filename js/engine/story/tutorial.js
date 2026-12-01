/* Scene Booker — engine/story/tutorial.js
 * SB.Tutorial: the guided first show, in the order a show really gets booked (design/spec/15-show-flow.md section 12).
 * Fifteen steps, each done when the state says so: notify() only says "something happened, look again", so a step done
 * by any route (a bot, a shortcut, a helper) still counts and nothing can deadlock. current() reads the step the state
 * is really at (a step finished without a notify is passed over on the read), so the line is never a step behind.
 * Pure on state, no DOM, and it draws from no random stream.
 *
 *   TIME      the clock: a night at a time, everything costs time, 4 hours on a work night and 10 off, answers come
 *             overnight. Two beats, each read with GOT IT (notify 'TIME'). Calling the night ends the lesson too
 *             (notify 'NIGHT' from SB.Week.endNight), and so does any look on a later day than the one it started on
 *             (t.day0): the lesson can never keep the desk shut (round 4, G3).
 *   REQUEST   the phone opens: a band wants a date (their message read)
 *   VET       LISTEN, PAGE, AROUND, then WAIT for the answer the next morning (SB.Vet). The to-do list (the evening
 *             activities) opens with this step: it is the first night with nothing to do but call it a night (round 3, F1)
 *   ROOM      ASK the room about the date (SB.Rooms.askDates). A house host answers the same night (hostTonight), so the
 *             WAIT stage only shows for a room that answers overnight
 *   TAKE      TAKE the night (SB.Rooms.take), TELL the band it's on (SB.Mail.tellBand), HELD while the room wants something
 *   DRAFT     the notebook opens: a bill of three in the booker's order (SB.Card.setDraft); ORDER when it is out of order
 *   ASKS      LOCAL, KIDS, SOUND, then WAIT for every yes
 *   FLYER     the craft mat opens: NAME (a first-timer's booking name), MAKE (the paste-up), PRINT (the MAKE_FLYER job)
 *   WORD      the to-do list is open already (VET): PICK (the sheet of ways to spread the flyer, put away once), FIRST and
 *             MORE (two jobs for getting the word out), then FOR_YOU (something for you)
 *   WAIT      PLAY (skip ahead on the clock, or call it a night), EVE (the night before); the notebook's DATES page counts
 *             the nights. JOBS (more of the word tonight) only until PROMO_MAX jobs are out, so the guided room is not swamped
 *   DOOR      PLAY, OPEN, DOOR: the night itself
 *   SETTLE    the envelope on the night screen
 *   RATINGS   the rating screens (notify 'RATINGS')
 *   FEED      tap a post to file its lesson (SB.Feed.file)
 *   FILES     the drawer opens: where the lessons live (notify 'FILES')
 * A stage can say `wait: true`: then the thing to do is call it a night (target 'lamp').
 * The first show is rigged so that doing what the texts say works: the room and the people the texts name say yes,
 * soon (rig), the local draw plays for a cut of the door (ask), and the door draws at least its floor (floor). The local
 * draw is picked to fill the guided room, not to swamp it (fitCloser): the town's biggest band in a carport turned half
 * the town away.
 * The desk has six things (spec 15 section 14.1) and fills in step by step: deskOpen / deskWhy (spec 15 section 12).
 * The first show lands a week out (C.LEAD.GUIDED, the opening's dates in js/content/legacy.js), so RIG_DAYS and the nudges
 * are counted to fit before day 7.
 * Three calls of the first show are the player's own (bigger moves B4): who closes, who opens, and sound. For each the
 * friend names two options and says which they would take, and either one works (makeCalls, weigh, calls). In about half
 * of new games one of the three opinions is the slightly weaker option, by a gap that is small by rule (FRIEND_OFF), worked
 * out from the game's own crowd guess. The rating screens name each call afterwards (SB.Ratings.build(...).calls).
 * Beyond the manifest: STEPS, TARGET, OPENS, OPEN_AT, PROMO_MAX, hostTonight, showOf, guiding, lets, cast, rig, floor, ask,
 * keeps, undone, payout, deskOpen, deskWhy, slots (the slots of its texts, with the host named as the room card names them),
 * calls, named, FRIEND_OFF.
 */
SB.module('Tutorial', function (SB) {
  'use strict';
  var STEPS = ['TIME', 'REQUEST', 'VET', 'ROOM', 'TAKE', 'DRAFT', 'ASKS', 'FLYER', 'WORD', 'WAIT', 'DOOR', 'SETTLE', 'RATINGS', 'FEED', 'FILES'];
  /* the desk object (one of the six of js/desk/scene.js) each step points at. 'clock' is the pinned night clock, 'lamp'
   * its buttons (skip ahead, else call it a night), 'night' the night screen, 'ratings' the rating screens. */
  var TARGET = { TIME: 'clock', REQUEST: 'phone', VET: 'phone', ROOM: 'phone', TAKE: 'phone', DRAFT: 'notebook', ASKS: 'notebook',
                 FLYER: 'paper', WORD: 'tonight', WAIT: 'lamp', DOOR: 'night', SETTLE: 'night', RATINGS: 'ratings', FEED: 'phone', FILES: 'drawer' };
  /* the desk object a step brings out (its deskNew note plays then) */
  var OPENS = { REQUEST: 'phone', VET: 'tonight', DRAFT: 'notebook', FLYER: 'paper', FILES: 'drawer' };
  /* while the walkthrough is on, the step each of the six desk objects opens at (the flyer board when the flyer is up;
   * the settings are the PAUSE button, never greyed) */
  var OPEN_AT = { phone: 'REQUEST', notebook: 'DRAFT', paper: 'FLYER', tonight: 'VET', wall: 'WORD', drawer: 'FILES' };
  /* an old save in the middle of the walkthrough (spec 14's steps): the nearest new step */
  var OLD = { ANSWER: 'REQUEST', HOLD: 'ROOM', BILL: 'DRAFT', SOUND: 'ASKS', FLYER: 'FLYER', PROMO: 'WORD', WAIT: 'WAIT', DOOR: 'DOOR',
              SETTLE: 'SETTLE', CLOSEOUT: 'RATINGS' };
  /* TIME_BEATS: two beats before the phone rings (an old save part-way through five is finished at once: done() reads
   * t.time >= TIME_BEATS). RIG_DAYS: days a band the texts name takes to say yes. ROOM_DAYS: the same for a room that is not
   * a house (a house host answers the same night, HOST_TONIGHT). */
  var TIME_BEATS = 2, RIG_DAYS = 2, ROOM_DAYS = 1, NUDGE_DAYS = 2, BILL_MIN = 3, PROMO_MIN = 2, PROMO_MAX = 3;
  /* a house host answers the room's question the same night in the guided show too (SB.Mail reads SB.Tutorial.hostTonight) */
  var HOST_TONIGHT = true;
  /* the local draw the guided show closes with: the biggest one in town whose public draw is at most this many times
   * what the guided room holds (spec 14 playtest: the top band in a 45-person carport drew 88 and turned 43 away) */
  var CLOSER_FIT = 1.9;
  /* the steps after the show that only the screens can finish fall away on their own this many days after the show */
  var LATE = { RATINGS: 2, FEED: 4, FILES: 7 };
  var VET_CHECKS = ['LISTEN', 'PAGE', 'AROUND'];
  /* move to config. FRIEND_OFF: the friend's three calls on the first show. chance: how often one of them is a candidate
   * to be the slightly weaker option; heads / money: how small the honest gap has to be for the friend to be off (people
   * for a band call, dollars for sound). Outside it the friend is right that game. */
  var FRIEND_OFF = { chance: .5, heads: [2, 8], money: [10, 40] };
  /* move to config. FRIEND_FIT: the least the other closer may sit with the touring band (SB.Card.pair's genre fit) */
  var FRIEND_FIT = .25;
  var CALL_KEYS = ['CLOSER', 'OPENER', 'SOUND'], HOUSE_PA = 'HOUSE_PA';

  function today(state) { return state.clock ? (state.clock.day || 0) : 0; }
  function week(state) { return state.clock ? (state.clock.week || 0) : 0; }
  function tut(state) { return SB.Chapters.ensure(state).tutorial; }
  function peek(state) { return state && state.story && state.story.tutorial ? state.story.tutorial : null; }
  function idx(step) { return STEPS.indexOf(step); }
  function stepOf(t) { return t && t.step ? (idx(t.step) >= 0 ? t.step : (OLD[t.step] || null)) : null; }
  function scratch(t) { var o = {}, k; for (k in t) o[k] = t[k]; o.wrong = {}; for (k in (t.wrong || {})) o.wrong[k] = t.wrong[k]; return o; }

  /* the show the walkthrough follows: the one already chosen, else the guided request's, else the player's first live show */
  function showOf(state, t) {
    var shows = state.shows || {}, s = t.showId ? shows[t.showId] : null, ids, i, first = null;
    if (s && s.status !== 'CANCELLED') return s;
    ids = Object.keys(shows).sort(function (a, b) { return (shows[a].day - shows[b].day) || (a < b ? -1 : 1); });
    for (i = 0; i < ids.length; i++) {
      s = shows[ids[i]];
      if (!s || s.status === 'CANCELLED' || (s.by && s.by !== 'player')) continue;
      if (t.requestId && s.requestId === t.requestId) return s;
      if (!first) first = s;
    }
    return first;
  }

  function played(s) { return !!s && s.status === 'PLAYED'; }
  function booked(s) { return !!s && (s.status === 'CONFIRMED' || played(s) || !!s.night); }
  function onBill(s, bandId) { return !!s && !!bandId && ((s.bill && s.bill.slots) || []).some(function (x) { return x.bandId === bandId; }); }

  /* ---------------- the cast ---------------- */

  /* who the texts name for this show: { showId, requestId, touring, closer, kids, sound, host, roomId } (ids; null when unknown) */
  function cast(state) {
    var w = SB.Chapters.walk(state), c = (state.director && state.director.cast) || {};
    return { showId: w.show ? w.show.id : null, requestId: w.request ? w.request.id : null, touring: w.touring ? w.touring.id : null,
             closer: w.closer ? w.closer.id : null, kids: w.kids ? w.kids.id : null, sound: c.sound || null, host: c.host || null, roomId: c.roomId || null };
  }
  function keepCast(state, t) {
    var c = cast(state), fit, closer, kids, room;
    if (!(c.closer && c.kids)) return;
    fit = fitCloser(state, c);
    closer = fit || c.closer; kids = c.kids;
    /* the card's usual order (SB.Card usualOrder) puts the bigger local last: when the band cast as the opener is the bigger
     * draw and still fits the room, the two swap places, so the friend's order and the card's agree (round 3, F16) */
    room = c.roomId && state.rooms ? state.rooms[c.roomId] : null;
    if (drawOf(state, kids) > drawOf(state, closer) && room && room.cap && drawOf(state, kids) <= room.cap * CLOSER_FIT) { fit = closer; closer = kids; kids = fit; }
    t.cast = { closer: closer, kids: kids };
    /* the Director's cast names the same two (its texts and events bind 'closer' and 'kids') */
    if (state.director && state.director.cast) { state.director.cast.closer = t.cast.closer; state.director.cast.kids = t.cast.kids; }
    makeCalls(state, t);
  }
  /* the band's public draw in the city, the number the card sorts the running order by */
  function drawOf(state, id) {
    var b = state.bands && state.bands[id];
    try { return b && SB.Bands && SB.Bands.publicDraw ? (SB.Bands.publicDraw(state, b, 'city') || 0) : 0; } catch (e) { return 0; }
  }
  /* fitCloser(state, c): the local draw that fills the guided room without swamping it: a band in town, free on the
   * request's first date, not the kids' band or the touring one, with no bad news on it, and the biggest public draw at
   * most CLOSER_FIT x the room's size. -> bandId, or null (keep the cast's own). Reads only. */
  function fitCloser(state, c) {
    var room = c.roomId && state.rooms ? state.rooms[c.roomId] : null, cap = room && room.cap, q = c.requestId && state.requests ? state.requests[c.requestId] : null,
        day = q && q.dates && typeof q.dates[0] === 'number' ? q.dates[0] : null, best = null, bestD = -1, id, b, dr;
    if (!cap || !SB.Bands || !SB.Bands.publicDraw) return null;
    for (id in (state.bands || {})) {
      b = state.bands[id];
      if (!b || !b.local || b.stage === 'ENDED' || id === c.kids || id === c.touring || (b.hid && b.hid.bad) || b.isPlayer || b.playerBand) continue;
      if (b.zoneId && b.zoneId !== 'city') continue;
      if (day !== null && SB.Bands.isFree) { try { if (!SB.Bands.isFree(state, id, day)) continue; } catch (e) { /* free */ } }
      try { dr = SB.Bands.publicDraw(state, b) || 0; } catch (e2) { dr = 0; }
      if (dr > cap * CLOSER_FIT) continue;
      if (dr > bestD || (dr === bestD && id < best)) { best = id; bestD = dr; }
    }
    return best;
  }
  /* the two locals the walkthrough drafts are in the band stack and known (vetted) from the start, like the rest of the
   * handover (spec 15 section 12): they no longer write in (the Director leaves their texts out while walking) */
  function stackLocals(state) {
    var c = cast(state), K = callsOf(peek(state));
    [c.closer, c.kids, K.CLOSER && K.CLOSER.b, K.OPENER && K.OPENER.b].forEach(function (id) {
      if (!id || !state.bands || !state.bands[id]) return;
      /* the other option of a call is never bad news either (SB.Vet rolls it the first time it looks) */
      if (id !== c.closer && id !== c.kids) { if (!state.bands[id].hid) state.bands[id].hid = {}; if (state.bands[id].hid.bad === undefined) state.bands[id].hid.bad = null; }
      if (SB.Bands && SB.Bands.addToStack && state.player && state.player.stack && typeof state.player.stack === 'object') SB.Bands.addToStack(state, id);
      if (SB.Vet && SB.Vet.markKnown && !(state.bands[id].vet && state.bands[id].vet.known)) { try { SB.Vet.markKnown(state, id); } catch (e) { /* no vetting in this build */ } }
    });
  }

  /* ---------------- the friend's three calls (bigger moves B4) ---------------- */

  /* t.calls, the save field (optional: an old save has none and walks as before, so every read goes through callsOf):
   *   { CLOSER: { a, b, says, gap, took }, OPENER: { a, b, says, gap, took }, SOUND: { a, b: 'HOUSE_PA', says, gap, took },
   *     off, cand, weighed, closed }
   * a is the cast's own pick (the closer, the opener, the sound person); b the other option (another local that fits the
   * room, another small local, the house PA). A call with no second option is left out, and the friend's old line is said.
   * The record is made with the cast (off and cand only); the calls themselves are named when the show is booked (weigh).
   * says: the option the friend would take ('a' | 'b'); gap: how far apart the two options are (people at the middle of
   * the crowd guess; dollars the player keeps, for sound); took: what the player did ('a' | 'b' | 'x' neither), written
   * when the DOOR step is reached. off: the one call where the friend's opinion is the slightly weaker option, or null.
   * cand: the order the calls are tried in for that (empty in the games where the friend is right about all three).
   * weighed: the day the options were worked out. closed: the show was played, so took no longer moves.
   * t.recastAt (also optional): the day the cast was looked at again as the notebook opened (recast).
   *
   * What the friend is never wrong about: the order of the bill (the touring band second to last, the big local draw
   * last: orderOk and misplaced hold to it whichever option closes), looking into every band, getting the room first,
   * paying the bands at the end of the night, and what a flyer needs. Only these three calls can be off, one a game at
   * most, and only by a gap inside FRIEND_OFF. floor() is untouched, so the first show still cannot lose money. */
  function callsOf(t) { return (t && t.calls) || {}; }
  function freeOn(state, id, days) {
    if (!SB.Bands || !SB.Bands.isFree) return true;
    return days.every(function (d) { try { return !!SB.Bands.isFree(state, id, d); } catch (e) { return true; } });
  }
  /* how two bands sit together (SB.Card.pair's genre fit, the public table); with no card they fit */
  function fitWith(state, a, b) {
    try { return SB.Card && SB.Card.pair ? SB.Card.pair(state, a, b).genre : 1; } catch (e) { return 1; }
  }
  /* the other locals in town a call could name: free on each of these nights, no bad news, not in `not` */
  function otherLocals(state, days, not) {
    return Object.keys(state.bands || {}).sort().filter(function (id) {
      var b = state.bands[id];
      if (!b || !b.local || b.stage === 'ENDED' || not.indexOf(id) >= 0 || (b.hid && b.hid.bad) || b.isPlayer || b.playerBand) return false;
      if (b.zoneId && b.zoneId !== 'city') return false;
      return freeOn(state, id, days);
    });
  }
  /* the one nearest in draw to `to` among ids (the lower id on a tie), or null */
  function nearest(state, ids, to) {
    var best = null, bestD = Infinity, d0 = drawOf(state, to);
    ids.forEach(function (id) { var d = Math.abs(drawOf(state, id) - d0); if (d < bestD) { best = id; bestD = d; } });
    return best;
  }
  /* makeCalls(state, t): made once, with the cast (keepCast), so only a game started with the calls has them. Which
   * call may be off is drawn here from a generator of its own, seeded from the game's seed: no shared stream moves.
   * The two options of each call are named, and weighed, when the show has its room and its night (weigh). */
  function makeCalls(state, t) {
    var r;
    if (t.calls) return;
    r = SB.rng.make('friend:' + state.seed);
    t.calls = { off: null, cand: r.chance(FRIEND_OFF.chance) ? r.shuffle(CALL_KEYS) : [] };
  }
  /* The two options of each call, for the night the show is on. a is the cast's own pick. Who closes: another local
   * free that night that fits the room (public draw at most CLOSER_FIT times what it holds), is a bigger draw than the
   * opener and no poor fit with the touring band (FRIEND_FIT), the nearest in draw to a. Who opens: another small
   * local free that night, smaller than either band that could close, the nearest in draw to a. Sound: the house PA for
   * nothing, where the room has one. No second option to be had: that call is left out. */
  function nameOptions(state, K, c, s) {
    var room = s.roomId && state.rooms ? state.rooms[s.roomId] : null, cap = room && room.cap, pool, alt;
    pool = otherLocals(state, [s.day], [c.closer, c.kids, c.touring]);
    alt = cap ? nearest(state, pool.filter(function (id) {
      var d = drawOf(state, id);
      return d <= cap * CLOSER_FIT && d > drawOf(state, c.kids) && (!c.touring || fitWith(state, c.touring, id) > FRIEND_FIT);
    }), c.closer) : null;
    if (alt) K.CLOSER = { a: c.closer, b: alt, says: 'a', gap: null, took: null };
    alt = nearest(state, pool.filter(function (id) {
      var d = drawOf(state, id);
      return id !== (K.CLOSER && K.CLOSER.b) && d < drawOf(state, c.closer) && (!K.CLOSER || d < drawOf(state, K.CLOSER.b));
    }), c.kids);
    if (alt) K.OPENER = { a: c.kids, b: alt, says: 'a', gap: null, took: null };
    if (c.sound && state.people && state.people[c.sound] && housePa(state, s)) K.SOUND = { a: c.sound, b: HOUSE_PA, says: 'a', gap: null, took: null };
  }
  /* a room's terms may word a line as they are read (the TEXT stream): the stream is put back, so asking leaves no trace */
  function housePa(state, s) {
    var streams = state.rng && state.rng.streams, key = SB.Enums.STREAM && SB.Enums.STREAM.TEXT, was = streams && key && streams[key] ? streams[key].slice() : null, t = null;
    if (!s || !s.roomId || !SB.Rooms || !SB.Rooms.terms) return false;
    try { t = SB.Rooms.terms(state, s.roomId, s.id); } catch (e) { t = null; return false; }
    finally { if (streams && key) { if (was) streams[key] = was; else delete streams[key]; } }
    return !(t && t.soundFee > 0);
  }
  /* the middle of the crowd guess with this bill (SB.Forecast.breakEven's lo and hi) */
  function midOf(state, s, ids) {
    var r = SB.Forecast.breakEven(state, s.id, { bill: ids });
    return r && typeof r.lo === 'number' && typeof r.hi === 'number' ? (r.lo + r.hi) / 2 : null;
  }
  /* what the player keeps at the middle of the guess with this on sound: the forecast read over a view of the state
   * that has them on the show; nothing real is changed */
  function keepOf(state, s, ids, who) {
    var v = Object.create(state), x = {}, k, r;
    for (k in s) if (Object.prototype.hasOwnProperty.call(s, k)) x[k] = s[k];
    x.crew = {}; for (k in (s.crew || {})) x.crew[k] = s.crew[k];
    x.crew.sound = who;
    v.shows = {}; for (k in state.shows) v.shows[k] = state.shows[k];
    v.shows[s.id] = x;
    r = SB.Forecast.breakEven(v, s.id, { bill: ids });
    return r && r.guess && typeof r.guess.you === 'number' ? r.guess.you : null;
  }
  /* recast(state, t, s): the town books shows of its own while the first one is walked through, and a local it took for
   * a night near ours answers no whatever the texts promised. So before the friend names anybody (the notebook is just
   * opening and nobody has been asked), a cast local that is no longer free on the show's night gives way to one that
   * is: for the closer the biggest draw that fits the room (as fitCloser), for the opener the nearest in draw to the
   * one it replaces. Nobody free to take the place: the cast stays. Looked at once (t.recastAt, the day; optional: a
   * save without it is looked at when its notebook next opens). -> true when the cast changed. */
  function recast(state, t, s) {
    var c = cast(state), room = s.roomId && state.rooms ? state.rooms[s.roomId] : null, cap = room && room.cap, closer = c.closer, kids = c.kids, pool, best = null, bestD = -1;
    var drafted = draftOf(state, s);
    function stays(id) { return !id || drafted.indexOf(id) >= 0 || onBill(s, id) || !!pending(state, 'BAND_PLAY', s.id, id) || freeOn(state, id, [s.day]); }
    if (!closer || !kids || typeof s.day !== 'number' || (stays(closer) && stays(kids))) return false;
    if (!stays(closer) && cap) {
      otherLocals(state, [s.day], [closer, kids, c.touring]).forEach(function (id) {
        var d = drawOf(state, id);
        if (d <= cap * CLOSER_FIT && d > drawOf(state, kids) && d > bestD) { best = id; bestD = d; }
      });
      if (best) closer = best;
    }
    if (!stays(kids)) {
      pool = otherLocals(state, [s.day], [closer, kids, c.touring]).filter(function (id) { return drawOf(state, id) < drawOf(state, closer); });
      kids = nearest(state, pool, kids) || kids;
    }
    if (closer === c.closer && kids === c.kids) return false;
    t.cast = { closer: closer, kids: kids };
    if (state.director && state.director.cast) { state.director.cast.closer = closer; state.director.cast.kids = kids; }
    return true;
  }
  /* weigh(state, t, s): the options of each call named (nameOptions) and both worked out honestly, once, when the show
   * has its room and the touring band its deal. A band call is the middle of the crowd guess with either band on the
   * bill; sound is what the player keeps at the middle of the guess with the paid person and with the house PA. The
   * friend says the better option ('a' on a tie), except for the one call that is off: the first of t.calls.cand whose
   * gap is small enough (FRIEND_OFF), where the friend says the slightly weaker one. A gap outside that, and the friend
   * is right that game. -> true when it was done (a forecast that cannot be read yet is tried again). */
  function weigh(state, t, s) {
    var K = t.calls, c = cast(state), base = [c.kids, c.touring, c.closer], N = {}, v = {}, i, k, x, rng;
    if (!(c.closer && c.kids) || !SB.Forecast || !SB.Forecast.breakEven) return false;
    try {
      nameOptions(state, N, c, s);
      if (N.CLOSER) v.CLOSER = [midOf(state, s, base), midOf(state, s, [c.kids, c.touring, N.CLOSER.b])];
      if (N.OPENER) v.OPENER = [v.CLOSER ? v.CLOSER[0] : midOf(state, s, base), midOf(state, s, [N.OPENER.b, c.touring, c.closer])];
      if (N.SOUND) v.SOUND = [keepOf(state, s, base, N.SOUND.a), keepOf(state, s, base, 'player')];
    } catch (e) { return false; }
    CALL_KEYS.forEach(function (k2) {
      var y = N[k2], a = v[k2] && v[k2][0], b = v[k2] && v[k2][1];
      delete K[k2];
      if (!y) return;
      K[k2] = y;
      if (typeof a !== 'number' || typeof b !== 'number') { y.gap = 0; return; }
      y.says = b > a ? 'b' : 'a';
      y.gap = Math.round(Math.abs(a - b) * 10) / 10;
    });
    K.off = null;
    for (i = 0; i < (K.cand || []).length && !K.off; i++) {
      k = K.cand[i]; x = K[k]; rng = k === 'SOUND' ? FRIEND_OFF.money : FRIEND_OFF.heads;
      if (x && x.gap >= rng[0] && x.gap <= rng[1]) { x.says = x.says === 'a' ? 'b' : 'a'; K.off = k; }
    }
    K.weighed = today(state);
    return true;
  }
  /* The cast as the player has it. For the two band calls, whichever option is on the draft (or asked, or booked) is the
   * closer (the opener); with both on, the bigger draw closes and the smaller opens; with neither, the friend's pick, and
   * closerAlt / kidsAlt name the other option. No calls (an old save): the cast as it is. Reads only. */
  function castNow(state, t, s, c) {
    var K = callsOf(t), o = {}, k, ids;
    for (k in c) o[k] = c[k];
    o.closerAlt = null; o.kidsAlt = null;
    if (!K.CLOSER && !K.OPENER) return o;
    ids = s ? draftOf(state, s) : [];
    function on(id) { return ids.indexOf(id) >= 0 || (!!s && (onBill(s, id) || !!pending(state, 'BAND_PLAY', s.id, id))); }
    function pick(x, big) {
      var a = on(x.a), b = on(x.b), da, db;
      if (a && b) { da = drawOf(state, x.a); db = drawOf(state, x.b); return { id: (big ? db > da : db < da) ? x.b : x.a, alt: null }; }
      if (a || b) return { id: a ? x.a : x.b, alt: null };
      return x.says === 'b' ? { id: x.b, alt: x.a } : { id: x.a, alt: x.b };
    }
    if (K.CLOSER) { k = pick(K.CLOSER, true); o.closer = k.id; o.closerAlt = k.alt; }
    if (K.OPENER) { k = pick(K.OPENER, false); o.kids = k.id; o.kidsAlt = k.alt; }
    return o;
  }
  /* what the player did about each call, off the bill and the crew: 'a', 'b', or 'x' (neither). With both bands of a
   * call on the bill, the one that plays later closed and the one that plays earlier opened. */
  function tookOf(K, s) {
    var ids = ((s && s.bill && s.bill.slots) || []).map(function (x) { return x.bandId; }), snd = s && s.crew ? s.crew.sound : null, out = {};
    function band(x, later) {
      var ia = ids.indexOf(x.a), ib = ids.indexOf(x.b);
      if (ia >= 0 && ib >= 0) return (later ? ia > ib : ia < ib) ? 'a' : 'b';
      return ia >= 0 ? 'a' : (ib >= 0 ? 'b' : 'x');
    }
    if (K.CLOSER) out.CLOSER = band(K.CLOSER, true);
    if (K.OPENER) out.OPENER = band(K.OPENER, false);
    if (K.SOUND) out.SOUND = snd === K.SOUND.a ? 'a' : (snd === 'player' ? 'b' : 'x');
    return out;
  }
  function atDoor(state, s) { return !!s && (played(s) || !!s.night || today(state) >= s.day); }
  function nameOfCall(state, id) {
    var p;
    if (id === HOUSE_PA) return say('story.tutorial.calls.housePa', {}) || 'the house PA';
    if (state.bands && state.bands[id]) return state.bands[id].name || '';
    p = state.people && state.people[id];
    return p ? (p.first || p.nick || '') : '';
  }
  /* named(state) -> the ids of the bands the friend names while the first show is walked through: the touring band, the
   * two locals of the cast and the other option of each band call. [] when nobody is being walked through. For anything
   * that books bands in town meanwhile (a band taken for a night near the guided one answers no). Reads only. */
  function named(state) {
    var c, K, out = [];
    if (!walking(state)) return out;
    c = cast(state); K = callsOf(peek(state));
    [c.touring, c.closer, c.kids, K.CLOSER && K.CLOSER.a, K.CLOSER && K.CLOSER.b, K.OPENER && K.OPENER.a, K.OPENER && K.OPENER.b].forEach(function (id) {
      if (id && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }
  /* calls(state) -> [{ k: 'CLOSER' | 'OPENER' | 'SOUND', says: { id, name }, other: { id, name },
   *                    took: 'SAID' | 'OTHER' | 'NEITHER' | null, off, gap }]
   * the calls of the guided first show, in that order, one to three of them ([] with no walkthrough, or an old save).
   * says is the option the friend would take, other the one they would not (id 'HOUSE_PA' for the house PA). took is null
   * until the night of the show. off (is this the call the friend got slightly wrong?) and gap (people, or dollars for
   * sound) are null until the show is played, so no screen can show the answer early. Reads only. */
  function calls(state) {
    var t = peek(state), K = callsOf(t), s = t ? showOf(state, t) : null, done = played(s), took = atDoor(state, s) ? tookOf(K, s) : {}, out = [];
    CALL_KEYS.forEach(function (k) {
      var x = K[k], said, other, tk;
      if (!x) return;
      said = x.says === 'b' ? x.b : x.a; other = x.says === 'b' ? x.a : x.b;
      tk = K.closed && x.took ? x.took : (took[k] || x.took || null);
      out.push({ k: k, says: { id: said, name: nameOfCall(state, said) }, other: { id: other, name: nameOfCall(state, other) },
                 took: tk ? (tk === 'x' ? 'NEITHER' : (tk === x.says ? 'SAID' : 'OTHER')) : null,
                 off: done ? K.off === k : null, gap: done && typeof x.gap === 'number' ? x.gap : null });
    });
    return out;
  }

  /* ---------------- reading the state ---------------- */

  /* an ask of this kind about this show that has not been answered yet (queued or sent), or a counter waiting */
  function pending(state, kind, showId, toId) {
    var k, a;
    for (k in (state.asks || {})) {
      a = state.asks[k];
      if (a.kind !== kind || (a.status !== 'QUEUED' && a.status !== 'SENT' && a.status !== 'COUNTER')) continue;
      if (showId && a.showId !== showId && !(a.payload && a.payload.showId === showId)) continue;
      if (toId && a.toId !== toId) continue;
      return a;
    }
    return null;
  }
  /* the deal has gone to the touring band (TELL THEM IT'S ON), or they are on the bill already */
  function told(state, requestId, s, touring) {
    var out = (state.mail && state.mail.out) || [], i, k, a;
    if (onBill(s, touring)) return true;
    for (i = 0; i < out.length; i++) if (out[i].requestId === requestId && out[i].action === 'OFFER') return true;
    for (k in (state.asks || {})) {
      a = state.asks[k];
      if (a.kind === 'TERMS' && a.requestId === requestId && a.status !== 'WITHDRAWN' && a.status !== 'NO') return true;
    }
    return false;
  }
  /* the band's checks, read straight off band.vet (a read never makes the record) */
  function vetOf(state, bandId) {
    var b = bandId && state.bands ? state.bands[bandId] : null, v = (b && b.vet) || {}, waiting, left;
    if (!b) return { vetted: true, waiting: false, left: [] };
    waiting = v.AROUND != null && v.aroundDue != null;
    left = v.known ? [] : VET_CHECKS.filter(function (c) { return v[c] == null; });
    return { vetted: !!v.known || (!left.length && !waiting), waiting: waiting, left: left, started: VET_CHECKS.some(function (c) { return v[c] != null; }) };
  }
  /* the request's message has been opened */
  function msgRead(state, requestId) {
    var q = requestId && state.requests ? state.requests[requestId] : null;
    return !!q && ((state.mail && state.mail.messages) || []).some(function (m) {
      return m && m.read && (m.id === q.messageId || (m.refs && m.refs.requestId === requestId));
    });
  }
  /* the rooms' answers for the show, open ones only */
  function openOffers(state, s) {
    var l = [];
    if (!s || !SB.Rooms || !SB.Rooms.offers) return l;
    try { l = SB.Rooms.offers(state, s.id) || []; } catch (e) { l = []; }
    return l.filter(function (o) { return o.status === 'OPEN' && o.open && o.open.length; });
  }
  /* the bill as drafted (SB.Card.draft: the draft, else the slots) */
  function draftOf(state, s) {
    var d = [];
    if (!s) return d;
    if (SB.Card && SB.Card.draft) { try { d = SB.Card.draft(state, s.id) || []; } catch (e) { d = []; } }
    else d = ((s.bill && s.bill.slots) || []).map(function (x) { return x.bandId; });
    return d;
  }
  /* the booker's order on the draft: the touring band second to last, the big local draw last */
  function orderOk(state, ids, c) {
    var n = ids.length, ti = c.touring ? ids.indexOf(c.touring) : -1, ci = c.closer ? ids.indexOf(c.closer) : -1;
    if (n < BILL_MIN) return true;
    if (ti >= 0 && ti !== n - 2) return false;
    if (ci >= 0 && ci !== n - 1) return false;
    return true;
  }
  /* the band to move up one place to get the bill into the booker's order: the others as they are, then the touring band,
   * then the big local draw. -> bandId or null */
  function misplaced(ids, c) {
    var want = ids.filter(function (id) { return id !== c.touring && id !== c.closer; }), i;
    if (c.touring && ids.indexOf(c.touring) >= 0) want.push(c.touring);
    if (c.closer && ids.indexOf(c.closer) >= 0) want.push(c.closer);
    for (i = 0; i < want.length; i++) if (ids[i] !== want[i]) return want[i];
    return null;
  }
  /* the telling jobs of the show (not the flyer): how many are done, and the next one to do tonight (soonest due, one
   * that fits tonight first). -> { n, next, fits } */
  function telling(state, s) {
    var n = 0, best = null, bestFit = null, jobs = state.jobs || {}, C = SB.Config;
    (s.jobs || []).forEach(function (id) {
      var j = jobs[id], c = j && C.JOBS[j.type], v = null, open, fits, due;
      if (!j || !c || c.group !== 'TELLING' || j.type === 'MAKE_FLYER') return;
      if (j.status === 'DONE') { n++; return; }
      try { v = SB.Jobs.get(state, id); } catch (e) { v = null; }
      if (!v) return;
      if (v.planned) { n++; return; }
      open = v.status === 'TODO' && !v.hidden && v.mode === 'HOURS' && v.window &&
             (v.window.state === 'OPEN' || v.window.state === 'CLOSING' || v.window.state === 'LATE');
      if (!open) return;
      fits = canNow(state, id);
      due = (typeof v.due === 'number' ? v.due : 1e6) + (v.opt && v.opt.kind ? 0.5 : 0);   // a plain job before an extra on the same day
      if (!best || due < best.due) best = { id: id, due: due };
      if (fits && (!bestFit || due < bestFit.due)) bestFit = { id: id, due: due };
    });
    return { n: n, next: bestFit ? bestFit.id : (best ? best.id : null), fits: !!bestFit };
  }
  function canNow(state, id) {
    var r = null;
    if (!SB.Week || !SB.Week.canDoNow) return true;
    try { r = SB.Week.canDoNow(state, id); } catch (e) { r = null; }
    return !!r && r.ok !== false;
  }
  function flyerJob(state, s) {
    var jobs = state.jobs || {}, i, j;
    for (i = 0; i < (s.jobs || []).length; i++) { j = jobs[s.jobs[i]]; if (j && j.type === 'MAKE_FLYER' && j.status !== 'DONE') return s.jobs[i]; }
    return null;
  }
  function designed(s) { return !!(s && s.flyer && (s.flyer.recipe || s.flyer.paste || s.flyer.spec)); }
  /* something for yourself off the to-do list on or after this day (SB.Evening's log) */
  function didForYou(state, from) {
    return ((state.evening && state.evening.log) || []).some(function (x) { return x && typeof x.day === 'number' && x.day >= from; });
  }
  function postsOf(state, showId) { return ((state.feed && state.feed.posts) || []).filter(function (p) { return p && p.showId === showId && p.day <= today(state); }); }
  function filed(state, showId) { return postsOf(state, showId).some(function (p) { return p.lessonKey && p.filed !== null && p.filed !== undefined; }); }

  /* is this step done? (may write t.wrong[step] and t.wordAt: done() is given a scratch copy on a read) */
  function done(state, t, step, s) {
    var c, d, o, p, ids, info;
    switch (step) {
      case 'TIME': return (t.time || 0) >= TIME_BEATS;
      case 'REQUEST':
        c = cast(state);
        return !!s || !!t.read || !!t.replied || msgRead(state, t.requestId) || vetOf(state, c.touring).started;
      case 'VET':
        c = cast(state);
        return vetOf(state, c.touring).vetted || (!!s && (!!s.roomId || booked(s) || !!pending(state, 'ROOM_DATES', s.id)));
      case 'ROOM': return !!s && (booked(s) || !!s.roomId || openOffers(state, s).length > 0);
      case 'TAKE':
        c = cast(state);
        return !!s && booked(s) && told(state, t.requestId || s.requestId, s, c.touring);
      case 'DRAFT':
        if (!s) return false;
        c = castNow(state, t, s, cast(state)); ids = draftOf(state, s);   // whichever option of a call is drafted closes (opens)
        o = orderOk(state, ids, c);
        if (ids.length >= BILL_MIN) {
          if (o) { delete t.wrong.DRAFT; return true; }
          t.wrong.DRAFT = 'ORDER';
        }
        /* mistakes are taught, not blocked: asking with the bill out of order (or short) goes on, the line says why */
        if ((ids.length >= 2 && (pending(state, 'BAND_PLAY', s.id) || ids.some(function (id) { return id !== c.touring && onBill(s, id); }))) || played(s) || s.night || (s.bill && s.bill.locked)) {
          if (ids.length < BILL_MIN && !t.wrong.DRAFT) t.wrong.DRAFT = 'SHORT';
          return true;
        }
        return false;
      case 'ASKS':
        if (!s) return false;
        if (played(s) || s.night) return true;
        ids = draftOf(state, s);
        d = SB.Jobs && SB.Jobs.billDone ? SB.Jobs.billDone(state, s) : true;
        /* the craft mat opens once every band on the bill has said yes; a sound person still out does not hold it (round 4
         * recheck R2: the NEXT strip already said to make the flyer while the mat was locked) */
        return ids.length > 0 && ids.every(function (id) { return onBill(s, id); }) && d;
      case 'FLYER':
        if (!s) return false;
        if (s.promo && s.promo.flyer) {
          info = null;
          try { info = SB.Card && SB.Card.info ? SB.Card.info(state, s) : null; } catch (e) { info = null; }
          if (info && info.missing && info.missing.length) t.wrong.FLYER = 'INFO'; else delete t.wrong.FLYER;
          return true;
        }
        if (played(s) || s.night) { t.wrong.FLYER = 'NONE'; return true; }
        return false;
      case 'WORD':
        if (!s) return false;
        if (played(s) || s.night || today(state) >= s.day) return true;
        p = telling(state, s);
        if (p.n < PROMO_MIN) return false;
        if (typeof t.wordAt !== 'number') t.wordAt = today(state);
        return !!t.forYou || today(state) > t.wordAt || didForYou(state, t.wordAt);
      case 'WAIT': return !!s && (today(state) >= s.day || played(s) || !!s.night);
      case 'DOOR': return !!s && (played(s) || !!(s.night && s.night.ended));
      case 'SETTLE': return played(s);
      case 'RATINGS': return played(s) && (!!t.ratings || filed(state, s.id) || today(state) >= s.day + LATE.RATINGS);
      case 'FEED':
        if (!played(s)) return false;
        p = postsOf(state, s.id);
        return filed(state, s.id) || (p.length > 0 && !p.some(function (x) { return x.lessonKey; })) || today(state) >= s.day + LATE.FEED;
      case 'FILES': return played(s) && (!!t.files || today(state) >= s.day + LATE.FILES);
    }
    return false;
  }

  /* ---------------- the stages ---------------- */

  /* what to do right now inside the step: { stage, bandId, slot, personId, jobId, roomId, day, wait } */
  function stageOf(state, t, step, s) {
    var c = cast(state), v, o, ids, i, want, job, K, alts, tn;
    switch (step) {
      case 'TIME': return { stage: 'B' + Math.min(TIME_BEATS, (t.time || 0) + 1) };
      case 'REQUEST': return { stage: 'READ', bandId: c.touring };
      case 'VET':
        v = vetOf(state, c.touring);
        if (v.left.length) return { stage: v.left[0], bandId: c.touring };
        return { stage: 'WAIT', bandId: c.touring, wait: true };
      case 'ROOM':
        if (s && pending(state, 'ROOM_DATES', s.id)) return { stage: 'WAIT', roomId: c.roomId, wait: true };
        return { stage: 'ASK', roomId: c.roomId };
      case 'TAKE':
        o = openOffers(state, s);
        if (o.length && !(s && s.roomId)) {
          o = o.filter(function (x) { return x.roomId === c.roomId; })[0] || o[0];
          return { stage: 'TAKE', roomId: o.roomId, day: o.open[0] };
        }
        if (!told(state, t.requestId || (s && s.requestId), s, c.touring)) return { stage: 'TELL', bandId: c.touring };
        return { stage: 'HELD', roomId: s ? s.roomId : null, wait: true };
      /* A call with two options (t.calls): the stage points at the friend's pick (bandId) and carries the other option
       * (alt) and the key of its two-option line (two: the step's `two` in js/content/story.js). The stage names are the
       * ones the screens already know. Once either option is on the draft the plain line is said about that one. */
      case 'DRAFT':
        c = castNow(state, t, s, c);
        ids = draftOf(state, s);
        if (ids.length >= BILL_MIN && !orderOk(state, ids, c)) return { stage: 'ORDER', bandId: misplaced(ids, c) };
        want = [c.kids, c.touring, c.closer]; alts = [c.kidsAlt, null, c.closerAlt];
        for (i = 0; i < want.length; i++) {
          if (want[i] && ids.indexOf(want[i]) < 0) return { stage: 'DRAFT', bandId: want[i], slot: ['OPEN', 'TOURING', 'CLOSE'][i], alt: alts[i] || null, two: alts[i] ? ['OPEN', null, 'CLOSE'][i] : null };
        }
        return { stage: 'DRAFT' };
      case 'ASKS':
        c = castNow(state, t, s, c);
        /* the draw first, then the kids (the card's own order: the headliner, then the opener), then sound */
        if (s && c.closer && !onBill(s, c.closer) && !pending(state, 'BAND_PLAY', s.id, c.closer)) return { stage: 'LOCAL', bandId: c.closer, slot: 'CLOSE', alt: c.closerAlt, two: c.closerAlt ? 'LOCAL' : null };
        if (s && c.kids && !onBill(s, c.kids) && !pending(state, 'BAND_PLAY', s.id, c.kids)) return { stage: 'KIDS', bandId: c.kids, slot: 'OPEN', alt: c.kidsAlt, two: c.kidsAlt ? 'KIDS' : null };
        ids = draftOf(state, s);
        for (i = 0; s && i < ids.length; i++) {
          if (ids[i] !== c.touring && !onBill(s, ids[i]) && !pending(state, 'BAND_PLAY', s.id, ids[i])) return { stage: 'LOCAL', bandId: ids[i] };
        }
        /* sound: done with a sound person asked or on the show, or with the house PA on it (crew.sound 'player'). The stage
         * always points at the person (personId: the screens ask a person there); lean says which way the friend leans. */
        if (s && !(s.crew && s.crew.sound) && !(c.sound && pending(state, 'CREW', s.id, c.sound)) && !pending(state, 'CREW', s.id)) {
          K = callsOf(t).SOUND;
          return K ? { stage: 'SOUND', personId: c.sound, alt: HOUSE_PA, lean: K.says === 'b' ? HOUSE_PA : c.sound, two: K.says === 'b' ? 'SOUND_PA' : 'SOUND' }
                   : { stage: 'SOUND', personId: c.sound };
        }
        return { stage: 'WAIT', wait: true };
      case 'FLYER':
        if (state.player && state.player.bookingName === '') return { stage: 'NAME' };
        if (!designed(s)) return { stage: 'MAKE' };
        job = s ? flyerJob(state, s) : null;
        if (job && !canNow(state, job)) return { stage: 'WAIT', jobId: job, wait: true };
        return { stage: 'PRINT', jobId: job };
      case 'WORD':
        /* first the sheet of ways to spread the flyer (js/ui/wordout.js, C.WORD_OUT): looked at and put away once */
        if (s && !t.wordOut && s.promo && s.promo.flyer && !played(s) && !s.night) return { stage: 'PICK', showId: s.id };
        o = s ? telling(state, s) : { n: 0, next: null, fits: false };
        if (o.n >= PROMO_MIN) {
          /* the night is already called (the hours ran out on the jobs): nothing off the list can be done tonight, so the
           * thing to do is call it a night and pick something for yourself tomorrow evening */
          tn = tonightOf(state);
          return tn && (tn.called || tn.open === false) ? { stage: 'WAIT', wait: true } : { stage: 'FOR_YOU' };
        }
        if (!o.next || !o.fits) return { stage: 'WAIT', jobId: o.next, wait: true };
        return { stage: o.n ? 'MORE' : 'FIRST', jobId: o.next };
      case 'WAIT':
        /* more of the word can still go out tonight: the to-do list first, then the night is called */
        o = s ? telling(state, s) : { n: 0, next: null, fits: false };
        if (o.next && o.fits && o.n < PROMO_MAX) return { stage: 'JOBS', jobId: o.next, target: 'tonight' };
        return { stage: s && s.day - today(state) === 1 ? 'EVE' : 'PLAY', wait: true };
      case 'DOOR': return { stage: s && s.night ? 'DOOR' : (s && today(state) >= s.day ? 'OPEN' : 'PLAY'), wait: !(s && (s.night || today(state) >= s.day)) };
      /* the house PA ran the sound: the line that names nobody to pay for it */
      case 'SETTLE': return { stage: 'SETTLE', two: s && s.crew && s.crew.sound === 'player' ? 'SETTLE_PA' : null };
      case 'RATINGS': return { stage: 'READ' };
      case 'FEED': return { stage: 'TAP' };
      case 'FILES': return { stage: 'OPEN' };
    }
    return { stage: null };
  }

  /* walking(state): the walkthrough is on and its show has not been played yet. While it is, nothing else arrives and
   * nothing interrupts: the Director holds its other mail and its week events, and Chapters holds its cutscenes. The one
   * test for "being walked through" (SB.Director.walking asks here): the game was started guided (state.director.guided,
   * written by the opening), its show has not been played, and the walkthrough was neither skipped nor ended. Reads only. */
  function walking(state) {
    var d = state && state.director, t = peek(state);
    if (!d || !d.guided || ((state.player && state.player.showsPlayed) || 0) > 0) return false;
    return !(t && (t.skipped || (t.done !== null && t.done !== undefined)));
  }

  /* is this the first show, still being walked through? */
  function guiding(state, showId) {
    var t = peek(state), s;
    if (!t || !t.on || ((state.player && state.player.showsPlayed) || 0) > 0) return null;
    s = showOf(state, t);
    return s && (!showId || s.id === showId) ? s : null;
  }

  /* lets(state, what): may this thing arrive now? true whenever the walkthrough is not on. While walking (round 3, B2):
   *   'SMALL'    a small text may come on a waiting night, once the room ask has gone out
   *   'REQUEST'  one new band request may come, once the guided show's flyer is up
   *   'EVENING'  the to-do list may be offered, once it is open on the desk
   * anything else is held while walking. Reads only. */
  function lets(state, what) {
    var t, s, k, a;
    if (!walking(state)) return true;
    t = peek(state);
    s = t ? showOf(state, t) : null;
    if (what === 'SMALL') {
      if (s && (s.roomId || booked(s))) return true;
      for (k in (state.asks || {})) {
        a = state.asks[k];
        if (a && (a.kind === 'ROOM_DATES' || a.kind === 'ROOM_HOLD' || a.kind === 'ROOM_CONFIRM') && a.status !== 'WITHDRAWN') return true;
      }
      return false;
    }
    if (what === 'REQUEST') return !!s && !!(s.promo && s.promo.flyer);
    if (what === 'EVENING') return deskOpen(state, 'tonight') === true;
    return false;
  }

  /* rig(state, ask): an ask the texts told the player to send (the room's dates, the touring band's deal, the two locals,
   * sound) is answered yes: the room the next morning, the rest within RIG_DAYS days. Both options of a band call
   * (t.calls) are rigged the same. -> { will: 'YES', days } or null. */
  function rig(state, a) {
    var s, c, ok = false, days = RIG_DAYS, K;
    if (!a) return null;
    s = guiding(state, a.showId || (a.payload && a.payload.showId) || null);
    if (!s) return null;
    c = cast(state);
    if (a.kind === 'ROOM_DATES') { ok = a.toId === c.roomId; days = ROOM_DAYS; }
    else if (a.kind === 'ROOM_HOLD' || a.kind === 'ROOM_CONFIRM') ok = a.toId === c.roomId;
    else if (a.kind === 'TERMS') ok = !!c.requestId && a.requestId === c.requestId;
    else if (a.kind === 'BAND_PLAY') {
      /* both options of who closes and of who opens say yes: either one works */
      K = callsOf(peek(state));
      ok = a.toId === c.kids || a.toId === c.closer || [K.CLOSER, K.OPENER].some(function (x) { return !!x && !!a.toId && (a.toId === x.a || a.toId === x.b); });
    }
    else if (a.kind === 'CREW') ok = a.toId === c.sound && a.payload && a.payload.role === 'sound';
    return ok ? { will: 'YES', days: days } : null;
  }

  /* floor(state, show): the guided first show draws at least the crowd that pays everybody promised and leaves the player
   * a little (SB.Night keeps it at the night's start). -> { paid } or null (any other show). Reads only. */
  var FLOOR_LEFT = 20;
  function floor(state, show) {
    var cap, n, f;
    if (!show || !guiding(state, show.id) || !SB.Night || !SB.Night.figureAt) return null;
    cap = (state.rooms && state.rooms[show.roomId] && state.rooms[show.roomId].cap) || 120;
    for (n = 1; n <= cap; n++) {
      f = SB.Night.figureAt(state, show, n);
      if (!f) return null;
      if (f.gap <= 0 && f.left >= FLOOR_LEFT) return { paid: Math.min(cap, Math.ceil(n * 1.1) + 1) };
    }
    return { paid: cap };
  }

  /* ask(state, bandId, showId): what the local that closes asks for the first show: a cut of the door, no flat fee.
   * -> { pay, amount } or null (the band's own ask stands). Reads only. */
  function ask(state, bandId, showId) {
    var s = guiding(state, showId), c;
    if (!s) return null;
    /* whichever option closes gets the deal; until one of them is on the draft, either would */
    c = castNow(state, peek(state), s, cast(state));
    return bandId === c.closer || (!!c.closerAlt && bandId === c.closerAlt) ? { pay: 'SHARE', amount: 0 } : null;
  }

  /* keeps(state, q): the band the texts name waits for the player. While the walkthrough is on and no show has been
   * played, its request does not lapse and no rival booker takes the band, as long as one of its dates is still ahead. */
  function keeps(state, q) {
    var t = peek(state), d = today(state);
    if (!q || !t || !t.on || !t.requestId || q.id !== t.requestId) return false;
    if (((state.player && state.player.showsPlayed) || 0) > 0) return false;
    return (q.dates || []).some(function (x) { return typeof x === 'number' && x > d; });
  }

  /* the show fell through: -> 'ROOM' to go back and ask a room again, 'END' when there is no show and the band's request
   * is gone, else null. Before TAKE there is nothing to fall through. */
  function fellThrough(state, t, step, s) {
    var q;
    if (idx(step) < idx('TAKE')) return null;
    if (s) {
      if (step === 'TAKE') return s.roomId || booked(s) || openOffers(state, s).length || pending(state, 'ROOM_DATES', s.id) ? null : 'ROOM';
      return booked(s) || s.roomId ? null : 'ROOM';
    }
    q = t.requestId && state.requests ? state.requests[t.requestId] : null;
    return q && (q.status === 'NEW' || q.status === 'REPLIED' || q.status === 'NEGOTIATING') ? 'ROOM' : 'END';
  }

  /* the step the state is really at: t.step, and on past every step already done. -> step or null (all done).
   * t is written (wrong, wordAt) only when the caller hands in the real record. */
  function reach(state, t, s) {
    var step = stepOf(t), guard = 0, f;
    if (!step) return null;
    f = fellThrough(state, t, step, s);
    if (f === 'END') return null;
    if (f === 'ROOM') step = 'ROOM';
    while (step && guard++ < STEPS.length + 1 && done(state, t, step, s)) step = STEPS[idx(step) + 1] || null;
    return step;
  }

  function advance(state, t) {
    var out = [], s, from, to, i, c;
    if (!t.on || !t.step) { learn(state, t); return out; }
    /* an old save in the middle of spec 14's walkthrough: the nearest new step; it has had its clock lesson, and the
     * touring band it was already booking counts as looked into */
    if (idx(t.step) < 0 && OLD[t.step]) {
      t.step = OLD[t.step]; t.time = TIME_BEATS;
      c = cast(state);
      if (idx(t.step) > idx('REQUEST') && c.touring && SB.Vet && SB.Vet.markKnown) { try { SB.Vet.markKnown(state, c.touring); } catch (e) { /* the band is gone */ } }
    }
    s = showOf(state, t);
    if (s && t.showId !== s.id) t.showId = s.id;
    if (!t.cast) keepCast(state, t);                    // the cast is fixed from the start, so the texts never change who they name
    from = t.step;
    if (fellThrough(state, t, from, s) === 'END') { t.on = false; t.step = null; t.done = week(state); t.lapsed = true; return out; }
    to = reach(state, t, s);
    /* as the notebook opens the cast is looked at once more (recast): a local the town has since booked gives way */
    if (s && s.roomId && to && (to === 'DRAFT' || to === 'ASKS') && t.recastAt === undefined && walking(state)) { recast(state, t, s); t.recastAt = today(state); }
    /* the friend's calls: named and weighed once the show has its room and the band its deal (the notebook opens), and
     * what the player did about each is written down from the night of the show until it is played */
    if (t.calls && s) {
      if (!t.calls.weighed && s.roomId && to && idx(to) >= idx('DRAFT') && idx(to) < idx('DOOR')) weigh(state, t, s);
      if (!t.calls.closed && (!to || idx(to) >= idx('DOOR')) && atDoor(state, s)) {
        (function (tk) { CALL_KEYS.forEach(function (k) { if (t.calls[k]) t.calls[k].took = tk[k] || 'x'; }); })(tookOf(t.calls, s));
        if (played(s)) t.calls.closed = true;
      }
    }
    if (walking(state)) stackLocals(state);             // after the calls are named: the other options are stacked and known too
    if (to && fellThrough(state, t, from, s) === 'ROOM' && idx(to) <= idx(from)) { t.step = to; t.nudgedAt = today(state); learn(state, t); return out; }
    for (i = idx(from); i >= 0 && i < STEPS.length && STEPS[i] !== to; i++) out.push(STEPS[i]);
    if (out.length) t.nudgedAt = today(state);
    if (!to) { t.step = null; t.on = false; t.done = week(state); }
    else t.step = to;
    learn(state, t);
    return out;
  }

  /* what the nights of a walked-through game have taught, written down when something happens (notify):
   *   t.stayTold   the day staying up was explained (the first night the hours ran out with work left)
   *   t.offDay     the first day off the ten hours were said on
   * Both optional: a save without them has not been told yet. */
  function learn(state, t) {
    var d = today(state), r = null, tn;
    if (!t.on || !t.step || !walking(state)) return;
    try { r = raw(state, scratch(t), showOf(state, t)); } catch (e) { r = null; }
    if (!r) return;
    if (r.g.out && t.stayTold === undefined) t.stayTold = d;
    tn = tonightOf(state);
    if (t.offDay === undefined && tn && tn.off && !tn.called && offLine(r.step, r.g, state)) t.offDay = d;
  }
  function tonightOf(state) { var tn = null; try { tn = SB.Week.tonight(state); } catch (e) { tn = null; } return tn; }

  /* turn the walkthrough on (a new game). A skipped walkthrough stays skipped. */
  function start(state) {
    var t = tut(state), d = state.director || {};
    if (t.skipped || t.done !== null) return { ok: true, step: t.step };
    t.on = true; t.step = STEPS[0]; t.nudgedAt = today(state); t.showId = null; t.replied = false; t.wrong = {}; t.time = 0;
    t.day0 = today(state);                              // the day the clock lesson began (notify: a later day ends it)
    t.requestId = d.firstRequestId || d.swapRequestId || null;
    advance(state, t);
    return { ok: true, step: t.step };
  }

  /* "I've done this before" */
  function skip(state) {
    var t = tut(state);
    if (t.done !== null) return { ok: true, step: null };
    t.on = false; t.step = null; t.skipped = true;
    if (state.settings) state.settings.ladder = false;     // "I've done this before": the whole desk, for good
    over(state, t);
    return { ok: true, step: null };
  }

  function say(path, ctx) { return !SB.text.off && SB.text.has(path) ? SB.text.line(path, ctx, null) : ''; }
  /* The slots of the walkthrough's texts. The host is named the way the room card and the phone name them (their nickname
   * when they have one, else first and last), so "Text Cowbell" is the same person in the friend's line and on the card
   * (round 3 verify b, 11: the friend said "Text Brittany" while the card said "You text Cowbell"). */
  function tutSlots(state) {
    var o = SB.Chapters.slots(state, 'tutorial'), d = state.director || {}, cast0 = d.cast || {}, room, pid, p, nm, t, K, c;
    room = cast0.roomId && state.rooms ? state.rooms[cast0.roomId] : null;
    pid = cast0.host || (room && room.ownerId);
    p = pid && state.people ? state.people[pid] : null;
    nm = p ? (p.nick || [p.first, p.last].filter(Boolean).join(' ')) : '';
    if (nm) o.host = nm;
    /* the friend's calls: {local} and {kids} are the closer and the opener as the player has them (the friend's pick
     * until one is drafted), {alt} and {altKids} the other option of each */
    t = peek(state); K = callsOf(t);
    if (K.CLOSER || K.OPENER) {
      c = castNow(state, t, t ? showOf(state, t) : null, cast(state));
      if (K.CLOSER) { o.local = quoted(state, c.closer) || o.local; o.closer = o.local; o.alt = quoted(state, c.closer === K.CLOSER.a ? K.CLOSER.b : K.CLOSER.a); }
      if (K.OPENER) { o.kids = quoted(state, c.kids) || o.kids; o.altKids = quoted(state, c.kids === K.OPENER.a ? K.OPENER.b : K.OPENER.a); }
    }
    return o;
  }
  /* a band's name for a sentence: one written in lowercase is quoted, as SB.Chapters does for the cast */
  function quoted(state, id) {
    var b = id && state.bands ? state.bands[id] : null, n = b ? (b.name || '') : '';
    return /^[a-z]/.test(n) ? '\u201c' + n + '\u201d' : n;
  }
  function mailWaiting(state) { try { return !!(SB.Mail && SB.Mail.needsYou && SB.Mail.needsYou(state).length); } catch (e) { return true; } }
  /* the stage line said on the first day off, when the stage has one ('<stage>_OFF'): its path, or null */
  function offLine(step, g, state) {
    var p = 'story.tutorial.steps.' + step + '.stages.', k = g.stage;
    if (!k || g.out || SB.text.off) return null;
    return SB.text.has(p + k + '_OFF') ? p + k + '_OFF' : null;
  }

  /* raw(state, t, s): the step and stage to show now -> { step, g, w } or null (nothing left to walk through). t is a
   * scratch copy on a read. Staying up: the first time the hours run out with something still to do tonight, the
   * stage is OUT (on the clock), said once. */
  function raw(state, t, s) {
    var step = reach(state, t, s), g, w = null, tn, d = today(state);
    if (!step) return null;
    g = stageOf(state, t, step, s);
    if (step === 'DRAFT' && g.stage === 'ORDER') w = 'ORDER';
    if (walking(state) && !g.wait && step !== 'TIME' && idx(step) < idx('DOOR')) {
      tn = tonightOf(state);
      if (tn && !tn.called && tn.left <= 0 && tn.stay && tn.stay.left > 0 && (t.stayTold === undefined || t.stayTold === d))
        g = { stage: 'OUT', wait: true, out: true, under: g.stage, jobId: g.jobId || null, bandId: g.bandId || null, slot: g.slot || null, personId: g.personId || null };
    }
    return { step: step, g: g, w: w };
  }

  /* what to show now: { step, n, of, target, stage, bandId, slot, personId, jobId, alt, two, lean, roomId, day, showId,
   * requestId, opens, text, more, nudge, wrong } or null. Reads only.
   * stage is what to do right now inside the step, target the desk object to go to for it, more the stage's own line;
   * text is the longer why under the line's "why?"; nudge the "you there?" once the step has sat NUDGE_DAYS days;
   * wrong the line for a step done badly (the bill out of order), else null; opens the desk object this step brought out. */
  function current(state) {
    var t0 = peek(state), t, s, ctx, g, tx, step, r, tn, off, base, held, nl;
    if (!t0 || !t0.on || !t0.step) return null;
    t = scratch(t0);
    s = showOf(state, t);
    r = raw(state, t, s);
    if (!r) return null;
    ctx = tutSlots(state);
    step = r.step; g = r.g;
    base = 'story.tutorial.steps.' + step;
    tx = g.stage ? say(base + '.stages.' + g.stage, ctx) : '';
    if (g.two) tx = say(base + '.two.' + g.two, ctx) || tx;        // the two-option form of the stage's line (the friend's calls)
    if (g.out) tx = say('story.tutorial.stayUp', ctx) || tx;
    else if (walking(state)) {
      /* the first day off (ten hours): the stage's own day-off line, on that day only */
      tn = tonightOf(state); off = tn && tn.off && (t.offDay === undefined || t.offDay === today(state)) ? offLine(step, g, state) : null;
      if (off) tx = say(off, ctx) || tx;
    }
    held = !g.out && nudgeHeld(state, t, step, g, s);
    nl = g.out || step === 'TIME' ? null : ((g.two && say(base + '.twoNudges.' + g.stage, ctx)) || say(base + '.nudges.' + g.stage, ctx) || say(base + '.nudge', ctx) || null);
    return { step: step, n: idx(step) + 1, of: STEPS.length,
             target: g.wait ? 'lamp' : (g.target || TARGET[step]),
             stage: g.stage, under: g.under || null, wait: !!g.wait,
             bandId: g.bandId || null, slot: g.slot || null, personId: g.personId || null, jobId: g.jobId || null,
             /* a call with two options: alt is the other one (a band id, or 'HOUSE_PA'), two the key of its line, lean
              * (sound only) the option the friend leans to (the person's id or 'HOUSE_PA'). null on every other stage. */
             alt: g.alt || null, two: g.two || null, lean: g.lean || null,
             roomId: g.roomId || null, day: typeof g.day === 'number' ? g.day : null,
             showId: s ? s.id : null, requestId: (s && s.requestId) || t.requestId || null, opens: OPENS[step] || null,
             text: say(base + '.text', ctx), more: tx || null,
             /* the "you there?" once the step has sat NUDGE_DAYS days, unless the thing it asks about is done (held), and the
              * line itself for the interface's own idle nudges (nudgeLine, null when held) */
             nudge: !held && nl && today(state) - (t.nudgedAt || 0) >= NUDGE_DAYS ? nl : null,
             nudgeLine: held ? null : nl, held: !!held,
             wrong: r.w || (t.wrong && t.wrong[step]) ? (say(base + '.wrong' + (t.wrong[step] && SB.text.has(base + '.wrong' + t.wrong[step]) ? t.wrong[step] : ''), ctx) || null) : null };
  }

  /* Is the thing this step's nudge asks about already done, or waiting on someone else? Then the nudge is held (round 3,
   * F14: "Nobody's written back yet?" after everyone said yes; "text Seth" while the strip said call it a night). The WAIT
   * step's own nudge is about mail, so it goes only while the phone has something that needs an answer. */
  function nudgeHeld(state, t, step, g, s) {
    var ids;
    if (step === 'TIME') return true;
    if (step === 'WAIT') return !mailWaiting(state);
    if (g.wait) return true;                              // a stage that waits on someone else has nothing to nag about
    switch (step) {
      case 'REQUEST': return !!t.read || msgRead(state, t.requestId);
      case 'ROOM': return !!s && (booked(s) || !!s.roomId || openOffers(state, s).length > 0 || !!pending(state, 'ROOM_DATES', s.id));
      case 'TAKE': return !!s && booked(s) && told(state, t.requestId || s.requestId, s, cast(state).touring);
      case 'ASKS':
        ids = s ? draftOf(state, s) : [];
        return !!s && ids.length > 0 && ids.every(function (id) { return onBill(s, id); });     // everyone has answered
      case 'FLYER': return !!s && !!(s.promo && s.promo.flyer);
      /* "open the doors" is for the moment before they are opened: once the night is on (or it is not yet the day) it says nothing */
      case 'DOOR': return g.stage !== 'OPEN';
      /* the phone's feed was opened (SB.Feed.read marks it) and nothing about this show is left unread: "go read a few" is done */
      case 'FEED': return !!s && !feedUnread(state, s.id);
    }
    return false;
  }
  /* are there posts about this show the player has not looked at? (an old save with no feed: nothing unread) */
  function feedUnread(state, showId) {
    var n = state.feed && typeof state.feed.readN === 'number' ? state.feed.readN : 0;
    return postsOf(state, showId).some(function (p) { return p && typeof p.n === 'number' && p.n > n; });
  }

  /* undone(state): while the walkthrough is on, the one thing tonight's step still has for the player to do tonight, as the
   * words that finish "You still haven't ..." (story.tutorial.undone); null when the step is waiting on someone else, or
   * on the night itself, or the walkthrough is off. Reads only. */
  function undone(state) {
    var c = current(state), tx;
    if (!c || !c.stage || c.wait || c.target === 'lamp' || c.step === 'TIME') return null;
    tx = (c.two && say('story.tutorial.undone.' + c.step + '_' + c.stage + '_TWO', tutSlots(state))) || say('story.tutorial.undone.' + c.step + '_' + c.stage, tutSlots(state));
    return tx ? { step: c.step, stage: c.stage, thing: tx } : null;
  }

  /* payout(state): paying out, one line for each part of the envelope in the order it is paid (the room, sound, the
   * touring band, the locals, you), only the parts this show has. -> [{ k, text }]; [] unless at SETTLE. Reads only. */
  function payout(state) {
    var t = peek(state), s, c, ctx, slots, has = {}, out = [], cur = current(state);
    if (!t || !t.on || !cur || cur.step !== 'SETTLE') return out;
    s = showOf(state, t);
    if (!s) return out;
    c = cast(state); ctx = tutSlots(state);
    slots = (s.bill && s.bill.slots) || [];
    has.ROOM = !!s.roomId; has.SOUND = !!(s.crew && s.crew.sound && s.crew.sound !== 'player'); has.YOU = true;   // the house PA is paid nothing
    has.TOURING = slots.some(function (x) { return x.role === 'TOURING' || (!!c.touring && x.bandId === c.touring); });
    has.LOCALS = slots.some(function (x) { return x.role !== 'TOURING' && !(c.touring && x.bandId === c.touring); });
    ['ROOM', 'SOUND', 'TOURING', 'LOCALS', 'YOU'].forEach(function (k) {
      var tx = has[k] ? say('story.tutorial.steps.SETTLE.tabs.' + k, ctx) : '';
      if (tx) out.push({ k: k, text: tx });
    });
    return out;
  }

  /* deskOpen(state, id): while the walkthrough is on, is this desk object (one of the six: pad, phone, notebook, paper,
   * tonight, drawer) open yet? true / false (anything else: false); undefined when the walkthrough is off (SB.Rungs
   * decides then). Reads only. */
  function deskOpen(state, id) {
    var t = peek(state), step, key = String(id);
    if (!t || !t.on || !t.step || t.skipped || (t.done !== null && t.done !== undefined)) return undefined;
    if (!OPEN_AT[key]) return false;
    step = reach(state, scratch(t), showOf(state, t)) || stepOf(t);
    return idx(step) >= idx(OPEN_AT[key]);
  }
  /* deskWhy(state, id): the one line on a greyed desk object, saying when it opens; '' when it is open. Reads only. */
  function deskWhy(state, id) {
    var key = String(id), ctx;
    if (deskOpen(state, id) !== false) return '';
    ctx = tutSlots(state);
    return say('story.tutorial.deskWhy.' + key, ctx) || say('story.tutorial.deskWhy.later', ctx);
  }

  /* Something happened: look again. eventName is one of
   *   TIME (or CLOCK)        one beat of the clock lesson was read (GOT IT)
   *   NIGHT                  the night was called (SB.Week.endNight; SB.Night sends it too, with data.showId, when a show
   *                          night begins). During the clock lesson it counts as getting the clock: the lesson ends there.
   *                          On any other step it is a plain re-check.
   *   READ (data.requestId)  the band's message was opened      REPLY (data.requestId)  the player answered a request
   *   RATINGS                the rating screens were read       FILES                   the folder was opened
   *   FOR_YOU                something for yourself was done    NUDGED                  the "you there?" text was shown
 *   WORD_OUT               the get-the-word-out sheet was put away (its picks made or left as they came)
   *   anything else: just re-check
   * The clock lesson has a second way out for a save already stuck in it (round 4, G3): t.day0 is the day the lesson began
   * (start), and any notify on a later day ends the lesson. A save with no t.day0 (made before this) gets today's on its
   * first notify, so the next night frees it. Optional: read with typeof t.day0 === 'number'.
   * -> { step, advanced: [steps just finished], done: bool }, or null when the walkthrough is off. */
  function notify(state, eventName, data) {
    var t = peek(state), adv, cur;
    if (!t || !t.on) return null;
    t = tut(state);
    data = data || {};
    if (!t.wrong) t.wrong = {};
    cur = stepOf(t);
    if ((eventName === 'TIME' || eventName === 'CLOCK') && cur === 'TIME') t.time = Math.min(TIME_BEATS, (t.time || 0) + 1);
    if (cur === 'TIME') {
      if (eventName === 'NIGHT') t.time = TIME_BEATS;                 // calling the night counts as getting the clock
      if (typeof t.day0 !== 'number') t.day0 = today(state);          // an old save: the next night frees it
      else if (today(state) > t.day0) t.time = TIME_BEATS;            // a later day than the lesson began on: it is over
    }
    if ((eventName === 'READ' || eventName === 'REPLY') && (!t.requestId || !data.requestId || data.requestId === t.requestId)) { t.read = true; if (eventName === 'REPLY') t.replied = true; }
    if (eventName === 'RATINGS') t.ratings = true;
    if (eventName === 'FILES') t.files = true;
    if (eventName === 'FOR_YOU' && cur === 'WORD') t.forYou = today(state);
    if (eventName === 'WORD_OUT') t.wordOut = true;                     // the get-the-word-out sheet was put away
    if (eventName === 'NUDGED') t.nudgedAt = today(state);
    adv = advance(state, t);
    over(state, t);
    return { step: t.step, advanced: adv, done: t.done !== null && t.done !== undefined };
  }

  /* the walkthrough just ended on a game that asks its setup afterwards (state.story.setup 'LATER'): the chapters look
     again now, so the setup scene is waiting at the desk and not a week later */
  function over(state, t) {
    if (!t.on && state.story && state.story.setup === 'LATER' && SB.Chapters && SB.Chapters.check) SB.Chapters.check(state);
  }

  return { start: start, skip: skip, current: current, notify: notify,
           /* beyond the manifest */
           STEPS: STEPS, TARGET: TARGET, OPENS: OPENS, OPEN_AT: OPEN_AT, TIME_BEATS: TIME_BEATS, PROMO_MAX: PROMO_MAX,
           showOf: function (state) { var t = peek(state); return t ? showOf(state, t) : null; },
           hostTonight: HOST_TONIGHT, guiding: guiding, lets: lets,
           walking: walking, cast: cast, rig: rig, floor: floor, undone: undone, payout: payout, ask: ask, keeps: keeps,
           deskOpen: deskOpen, deskWhy: deskWhy, slots: tutSlots,
           /* the friend's three calls (bigger moves B4) */
           calls: calls, named: named, FRIEND_OFF: FRIEND_OFF };
});
