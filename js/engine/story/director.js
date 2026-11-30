/* Scene Booker — engine/story/director.js
 * SB.Director: the opening and its scripted first month, the week director (budgets, tiers, quiet weeks), binding and
 * rendering of content events, the stops of a show night, and the risks line. Owner: E4.
 * Spec: design/spec/02-engine.md 4b, 5.1, 5.6; 03-content.md 8 and 10; mechanics 3.6 and 3.7.
 * Streams: DIRECTOR (the week), 'show:' + showId (which risks of a night come up, 00-overview 6.3).
 */
SB.module('Director', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util, D = C.DIRECTOR;
  var AT_ORDER = ['DOORS', 'SET:1', 'CHANGEOVER', 'SET:PEAK', 'LATE', 'SETTLE'];
  var RAISED_ELSEWHERE = { DOORS: 1, DOORS_FULL: 1, COUNT: 1, DEAL_DISPUTE: 1, HOLD_CHALLENGED: 1, TOUR_CANCELLED: 1, OVER_THE_NUMBER: 1, PA_SQUEAL: 1 };
  var TIER_RANK = { GENTLE: 0, REAL: 1, HARD: 2 };
  // SPEC?: a night event with no `risk` has no chance in 03-content 8.1; it comes up with this chance times its weight.
  var NIGHT_P_NO_RISK = 0.1;
  /* spec 15 section 8: trouble a high vibe makes rarer (besides the incidents), and the first show's one sure call */
  var TROUBLE = { DISRESPECT: 1, HARD_CASE: 1, LET_ME_IN: 1, CREW_IN_FREE: 1 };
  var SURE_FIRST = 'FIVE_MINUTES';
  /* round 3 (playtest fix list B4), kept here until config takes them:
   *   GUIDED_STOPS: move to config as C.NIGHT_FLOW.stops.guided. The walked-through first show has this many calm calls (events marked calm: true).
   *   BETS: move to config as C.NIGHT_FLOW.bets (config has them since the round 3 build; these are the fallbacks). moreIn.heads: how
   *   many more people "a few more" is, and they pay; moreIn.trouble: the chance somebody notices a room let over its number;
   *   housePA.squeal: the chance a free house PA with nobody on it squeals during the biggest set; housePA.q: what the squeal costs
   *   the night's q when nothing is done about it (an option's `squeal` is the share of it that answer costs). Both bets from the
   *   second show on, never on the first. */
  var GUIDED_STOPS = [2, 3];                                                                    // move to config
  var BETS = { moreIn: { heads: [3, 8], trouble: 0.25 }, housePA: { squeal: 0.2, q: -6 } };   // move to config
  var OVER_EVENT = 'OVER_THE_NUMBER', SQUEAL_EVENT = 'PA_SQUEAL';
  // SPEC?: BAND_DROPS is raised "by a band's reliability" with no rate given: (1 - rel) times this, per band per week.
  var BAND_DROP_K = 0.15;
  /* round 3 (B2 c, d): waiting nights.
   *   SMALL_CHANCE: move to config as C.SMALL_TEXTS.chance (config has it; this is the fallback). On a night when at least one
   *   ask is out and nothing waits for the player's answer, one small text (an event marked small: true) comes with this chance.
   *   SMALL_STREAM: its own random stream, so the week's draw is the same with or without it.
   * Save fields, all read with defaults: director.smallDay (the last night a small text was rolled for, null), director.smallSeen
   * ({ eventId: day } of the ones shown, {}), director.walkRequest (the id of the one band request let in while the first show
   * is walked through, null until then, false when none could be made). */
  var SMALL_CHANCE = 0.6;                                                                       // move to config
  var SMALL_STREAM = 'director:small';
  /* bigger moves (B1, B2, B5), lane w2-texts: the town's texts and the favours coming due.
   *   TEXT_EVENTS: which event each deal kind and each payback kind is raised as (events marked town: true / payback: true, kept
   *   out of the week's draw by eligibleWeek).
   *   SHOW2_GAP: move to config (the same numbers as SB.Rooms NEXT_GAP). The one band request that comes in while show 1 is
   *   walked through asks for a night this many days after the guided show.
   * Save field, read with a default: director.textDay (the last night one of a payback, a deal or a small text was put to the
   * player, null), so a night never gets two of the three. */
  var TEXT_EVENTS = { SPARE_NIGHT: 'TOWN_SPARE_NIGHT', SHARE_BAND: 'TOWN_SHARE_BAND', CLASH: 'TOWN_CLASH',
                      HELP: 'PAYBACK_HELP', RIDE: 'PAYBACK_RIDE', SLOT: 'PAYBACK_SLOT' };
  var SHOW2_GAP = [12, 16];                                                                     // move to config

  /* The scripted first month of 03-content 10, used when SB.Content.legacy.opening.script is absent.
   * While the first show is walked through (walking()) an entry can say where it goes instead: walkDay is the day of its
   * week it arrives on, walkAfter: true holds it until the guided show is played, walkSkip: true leaves it out (spec 15
   * section 12: the guided show's one message is the touring band's; the two locals go into the band stack (SB.Tutorial)
   * and are drafted from the notebook's roster, so their "give us a show" texts would only be noise). */
  var DEFAULT_SCRIPT = [
    { week: 0, day: 0, post: 'REQUEST', template: 'CAREFUL', first: true, from: 'PEER', dates: [18, 19], guided: [11, 12], ask: 'DOOR' },
    { week: 0, day: 0, walkSkip: true, post: 'LOCAL', path: 'people.band.FIRST_ASK', band: 'CLOSER' },
    { week: 0, day: 0, walkAfter: true, post: 'REQUEST', template: 'MASS' },
    { week: 0, day: 0, walkAfter: true, post: 'OWNER', path: 'people.owner.HOST.HELLO' },
    { week: 0, day: 2, walkSkip: true, post: 'LOCAL', path: 'people.band.FIRST_ASK', band: 'KIDS_OPENER' },
    { week: 1, walkAfter: true, event: 'SOUND_GOT_A_GIG' },
    { week: 3, day: 0, post: 'REQUEST', template: 'OVERSELL', calendar: 'ANY', ask: 'GUARANTEE' },
    { week: 3, day: 0, post: 'CONTACT', path: 'people.contact.OUTGOING.NUDGE' },
    { week: 5, day: 0, post: 'REQUEST', template: 'SWAP', from: 'PEER', dates: [66, 67], cross: 'CAREFUL' },
    { week: 6, day: 1, post: 'REQUEST', template: 'FRIEND', from: 'SWAP_CIRCLE', if: 'SWAP_HOST_OK' },
    { week: 9, day: 0, post: 'REQUEST', template: 'RESCUE', lead: [5, 6] }
  ];

  /* ---------------- small helpers ---------------- */

  function today(state) { return state.clock ? (state.clock.day || 0) : 0; }
  function week(state) { return state.clock ? (state.clock.week || 0) : 0; }
  function rng(state) { return SB.rng.stream(state, E.STREAM.DIRECTOR); }
  function textRng(state) { return SB.rng.stream(state, E.STREAM.TEXT); }
  function isArr(x) { return Array.isArray(x); }

  function dir(state) {
    var d = state.director = state.director || {};
    if (!isArr(d.queue)) d.queue = [];
    if (!isArr(d.followups)) d.followups = [];
    if (!d.used || typeof d.used !== 'object') d.used = {};
    if (d.lastHardWeek === undefined) d.lastHardWeek = null;
    if (d.quietWeek === undefined) d.quietWeek = null;
    if (d.opening === undefined) d.opening = null;
    if (!isArr(d.later)) d.later = [];          // postponed posts: { day, what: 'SCRIPT' | 'MESSAGE' | 'LOCAL', ... }
    if (!d.live || typeof d.live !== 'object') d.live = {};   // decision id -> { eventId, bind, showId } until resolved
    return d;
  }

  function pack(state) {
    if (!SB.Cities || !state.citySlug || (SB.Cities.isLoaded && !SB.Cities.isLoaded(state.citySlug))) return null;
    return SB.Cities.pack(state);
  }

  function render(node, slots, state) {
    if (SB.text.off || node === undefined || node === null) return '';
    if (typeof node === 'string') return SB.text.render(node, slots, textRng(state));
    if (isArr(node)) { var ok = node.filter(function (n) { return typeof n === 'string' || (n && typeof n.t === 'string'); }); if (!ok.length) return ''; var n = textRng(state).pick(ok); return SB.text.render(typeof n === 'string' ? n : n.t, slots, textRng(state)); }
    if (typeof node.t === 'string') return SB.text.render(node.t, slots, textRng(state));
    return '';
  }

  function line(state, path, slots) { return SB.text.has(path) ? SB.text.line(path, slots, textRng(state)) : ''; }

  function personName(state, id) {
    var p = id && state.people && state.people[id];
    return p ? [p.first, p.last].filter(Boolean).join(' ') : '';
  }
  function firstName(state, id) { var p = id && state.people && state.people[id]; return p ? p.first || '' : ''; }

  function liveShows(state) {
    return Object.keys(state.shows || {}).map(function (id) { return state.shows[id]; })
      .filter(function (s) { return s && (s.status === E.SHOW.DRAFT || s.status === E.SHOW.CONFIRMED) && s.day >= today(state); })
      .sort(function (a, b) { return a.day - b.day; });
  }

  function slotsOf(show) { return show && show.bill && show.bill.slots ? show.bill.slots : []; }

  /* ---------------- events: the catalogue ---------------- */

  function events(state) {
    var gen = isArr(SB.Content.events) ? SB.Content.events : [], p = pack(state), city = (p && isArr(p.events)) ? p.events : [];
    var replaced = {};
    city.forEach(function (e) { if (e.replaces) replaced[e.replaces] = true; });
    return { general: gen.filter(function (e) { return !replaced[e.id]; }), city: city };
  }

  function eventById(state, id) {
    var all = events(state), i, l = all.general.concat(all.city);
    for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    var gen = isArr(SB.Content.events) ? SB.Content.events : [];
    for (i = 0; i < gen.length; i++) if (gen[i].id === id) return gen[i];
    return null;
  }

  /* ---------------- binding (03-content 8.2) ---------------- */

  function refsFromShow(state, show) {
    var b = { show: show.id }, s = slotsOf(show), room = show.roomId && state.rooms ? state.rooms[show.roomId] : null, i;
    for (i = 0; i < s.length; i++) {
      if (s[i].role === E.BILL_ROLE.TOURING && !b.touring) b.touring = s[i].bandId;
      if (s[i].role === E.BILL_ROLE.LOCAL && !b.band) b.band = s[i].bandId;
    }
    if (s.length) { b.opener = s[0].bandId; b.closer = s[s.length - 1].bandId; }
    if (room) { b.room = room.id; if (room.ownerId) b.owner = room.ownerId; }
    ['sound', 'security', 'floor'].forEach(function (k) { if (show.crew && show.crew[k] && show.crew[k] !== 'player') b[k] = show.crew[k]; });
    if (show.zoneId) b.zone = show.zoneId;
    return b;
  }

  function metPeople(state, pred) {
    return Object.keys(state.people || {}).filter(function (id) {
      var p = state.people[id];
      return p && (!p.state || p.state === 'ACTIVE') && p.met !== null && p.met !== undefined && (!pred || pred(p));
    });
  }

  function candidates(state, ref, ev, show) {
    var ids = [];
    switch (ref) {
      case 'owner':
        Object.keys(state.rooms || {}).forEach(function (id) { var r = state.rooms[id]; if (r.open !== false && r.ownerId && (r.playerShows || 0) > 0) ids.push(r.ownerId); });
        if (!ids.length) Object.keys(state.rooms || {}).forEach(function (id) { var r = state.rooms[id]; if (r.open !== false && r.ownerId && (r.ownerRel || 0) > C.OWNER.start) ids.push(r.ownerId); });
        return ids;
      case 'room':
        return Object.keys(state.rooms || {}).filter(function (id) { var r = state.rooms[id]; return r.open !== false && ((r.playerShows || 0) > 0 || (r.ownerRel || 0) > C.OWNER.start); });
      case 'band':
        return Object.keys(state.bands || {}).filter(function (id) { var b = state.bands[id]; return b.local && b.stage !== 'ENDED' && (b.shows || []).length > 0; });
      case 'helper':
        return SB.People.circle(state).people.map(function (p) { return p.id; });
      case 'booker':
        return Object.keys(state.bookers || {}).filter(function (id) { var p = state.people && state.people[id]; return state.bookers[id].active !== false && p && p.met !== null && p.met !== undefined; });
      case 'contact':
        return Object.keys(state.contacts || {}).filter(function (id) { var p = state.people && state.people[id]; return (p && p.met !== null && p.met !== undefined) || (state.contacts[id].strength || 0) >= C.CONTACT.weakUnder; });
      case 'person':
        if (ev && ev.if && ev.if.onList) {
          var onBill = {};
          slotsOf(show).forEach(function (s) { var b = state.bands[s.bandId]; (b && b.members || []).forEach(function (m) { onBill[m.personId] = true; }); });
          return Object.keys(state.people || {}).filter(function (id) { var p = state.people[id]; return p.listed && (!p.state || p.state === 'ACTIVE') && !onBill[id]; });
        }
        // SPEC?: "has been to five of the player's shows" is not counted anywhere; a regular face, or someone met, not yet helping.
        ids = ((state.regulars && state.regulars.faces) || []).filter(function (id) { var p = state.people && state.people[id]; return p && !p.listed; });
        if (!ids.length) ids = metPeople(state, function (p) { return !p.listed && (p.roles || []).indexOf('OWNER') < 0; });
        var inCircle = {};
        SB.People.circle(state).people.forEach(function (p) { inCircle[p.id] = true; });
        return ids.filter(function (id) { return !inCircle[id]; });
      case 'regular':
        return ((state.regulars && state.regulars.faces) || []).filter(function (id) { return state.people && state.people[id]; });
      case 'zone':
        return Object.keys(state.zones || {}).filter(function (id) { return state.zones[id].kind !== 'PEER'; });
    }
    return [];
  }

  function condsNaming(conds, ref) {
    var o = {}, k, any = false;
    for (k in conds || {}) if (conds[k] && typeof conds[k] === 'object' && !isArr(conds[k]) && conds[k].who === '$' + ref) { o[k] = conds[k]; any = true; }
    return any ? o : null;
  }

  function newName(state) {
    var f = SB.Content.names && SB.Content.names.first, g = E.GEN_KEY[rng(state).int(0, 2)];
    var l = f && isArr(f[g]) ? f[g] : [];
    return l.length ? rng(state).pick(l) : '';
  }

  function needsShow(ev) {
    var k;
    if ((ev.bind || []).indexOf('show') >= 0) return true;
    for (k in ev.if || {}) if (['daysOut', 'roomKind', 'outdoor', 'ages', 'jobDone', 'jobNotDone', 'hasCrew', 'deal', 'written', 'label', 'bands', 'slot'].indexOf(k) >= 0) return true;
    return (ev.bind || []).some(function (r) { return ['touring', 'closer', 'opener', 'sound', 'security', 'floor'].indexOf(r) >= 0; });
  }

  /* Bind an event. opts = { show: Show (night: that show only), scripted, skipIf }. Returns { bind, showId } or null. */
  function bindEvent(state, ev, opts) {
    opts = opts || {};
    var shows, i, b, ok, conds = ev.if || {}, k;
    if (opts.skipIf) { conds = {}; for (k in ev.if || {}) if (k !== 'daysOut') conds[k] = ev.if[k]; }
    if (opts.show || needsShow(ev)) {
      shows = opts.show ? [opts.show] : liveShows(state);
      for (i = 0; i < shows.length; i++) {
        b = refsFromShow(state, shows[i]);
        if (!fillRefs(state, ev, b, shows[i], conds)) continue;
        ok = (ev.bind || []).every(function (r) { return r === 'show' || !!b[r]; });
        if (!ok) continue;
        b.new = newName(state);
        if (SB.Effects.test(state, conds, { show: shows[i], bind: b, night: !!opts.show })) return { bind: b, showId: shows[i].id };
      }
      return null;
    }
    b = {};
    if (!fillRefs(state, ev, b, null, conds)) return null;
    b.new = newName(state);
    return SB.Effects.test(state, conds, { show: null, bind: b }) ? { bind: b, showId: null } : null;
  }

  /* Fill the refs the event lists that the show did not give. False when one cannot be filled. */
  function fillRefs(state, ev, b, show, conds) {
    var refs = ev.bind || [], i, ref, cands, part, r;
    for (i = 0; i < refs.length; i++) {
      ref = refs[i];
      if (ref === 'show' || b[ref]) continue;
      cands = candidates(state, ref, ev, show);
      part = condsNaming(conds, ref);
      if (part) cands = cands.filter(function (id) { var t = U.copy(b); t[ref] = id; return SB.Effects.test(state, part, { show: show, bind: t }); });
      if (!cands.length) return false;
      r = rng(state).pick(cands);
      b[ref] = r;
      if (ref === 'owner' && !b.room) Object.keys(state.rooms || {}).forEach(function (id) { if (state.rooms[id].ownerId === r && !b.room) b.room = id; });
    }
    return true;
  }

  /* ---------------- decisions ---------------- */

  function buildDecision(state, ev, bound, kind, at, day, half, extra) {
    var d = dir(state), id = U.newId(state, 'd'), ctx = { show: bound.showId, bind: bound.bind, night: kind !== E.DECISION.INTERRUPT, extra: extra || null };
    var sl = SB.Effects.slots(state, ctx);
    if (typeof at === 'number') sl.t = SB.time.clock(at);
    var betShow = bound.showId && state.shows ? state.shows[bound.showId] : null;
    var options = (ev.options || []).map(function (o) {
      var en = o.needs ? SB.Effects.test(state, o.needs, ctx) : true, v = optionNow(state, betShow, o), view;
      view = { id: o.id, label: render(v.label, sl, state), likely: render(v.likely || '', sl, state),
               costs: SB.Effects.preview(state, v.effects || [], ctx), enabled: en,
               why: en ? null : SB.Effects.why(state, o.needs, ctx) };
      if (v.bet) view.bet = v.bet.k || true;               // a bet tonight (round 3): the screen may mark it, and Night.auto never takes it for the player
      return view;
    });
    if (options.length && !options.some(function (o) { return o.enabled; })) { options[0].enabled = true; options[0].why = null; }
    d.live[id] = { eventId: ev.id, bind: bound.bind, showId: bound.showId };
    var dec = { id: id, kind: kind, eventId: ev.id, showId: bound.showId || null, day: day, half: half,
                at: typeof at === 'number' ? at : null, tier: ev.tier || null,
                title: render(ev.title, sl, state), body: render(ev.body, sl, state), options: options };
    if (ev.small) dec.small = true;                 // a small text (round 3, B2 c): the screen may show it as one
    return dec;
  }

  function resolve(state, decision, optionId) {
    if (!decision || typeof decision !== 'object') SB.fail('Director.resolve', 'decision must be a Decision');
    var d = dir(state), live = d.live[decision.id] || { eventId: decision.eventId, bind: {}, showId: decision.showId };
    var ev = eventById(state, live.eventId);
    if (!ev) SB.fail('Director.resolve', 'no event "' + live.eventId + '"');
    var opt = (ev.options || []).filter(function (o) { return o.id === optionId; })[0];
    if (!opt) SB.fail('Director.resolve', 'event ' + ev.id + ' has no option "' + optionId + '"');
    if (live.showId && !(state.shows && state.shows[live.showId])) live.showId = null;
    if (ev.town || ev.payback) return resolveText(state, decision, live, ev, opt);
    var ctx = { show: live.showId, bind: live.bind || {}, night: decision.kind !== E.DECISION.INTERRUPT, out: {} };
    /* round 3 (B4 c): from the second show on an option may be a bet with its own words and effects (optionNow) */
    var betShow = live.showId && state.shows ? state.shows[live.showId] : null, now = optionNow(state, betShow, opt);
    var chips = SB.Effects.preview(state, now.effects || [], ctx);
    var records = SB.Effects.apply(state, now.effects || [], ctx);
    if (betShow && betShow.night) {
      /* more people in than the room holds: the few more pay at the door, and Night asks overCapStop() once whether somebody notices */
      if (now.bet && now.bet.k === 'MORE_IN') {
        betShow.night.overCap = true;
        var more = now.bet.heads ? moreInEffect(state, betShow) : null;
        if (more) records = records.concat(SB.Effects.apply(state, [more], ctx) || []);
      }
      /* something that cost the biggest set some of its energy (the PA squealing through it): read by SB.Night */
      if (typeof opt.setEnergy === 'number' && opt.setEnergy >= 0) {
        var hitBand = (slotsOf(betShow)[peakIndex(betShow)] || {}).bandId;
        if (hitBand) { betShow.night.setHits = betShow.night.setHits || {}; betShow.night.setHits[hitBand] = num(betShow.night.setHits[hitBand], 1) * opt.setEnergy; }
      }
    }
    /* spec 15 section 8: how the player handled it sets the vibe (an option's `vibe`: CALL_OUT, QUIET or LET_GO) */
    if (opt.vibe && typeof SB.Effects.vibe === 'function') records = records.concat(SB.Effects.vibe(state, opt.vibe, ctx) || []);
    var sl = SB.Effects.slots(state, ctx);
    var text = ctx.out.text || render(now.result || '', sl, state);
    records.push({ t: E.REC.CHOICE, day: today(state), half: (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY',
                   showId: live.showId || null, text: SB.text.off ? '' : text,
                   decisionId: decision.id, eventId: ev.id, optionId: optionId, chips: chips });
    delete d.live[decision.id];
    if (live.showId && SB.Moments && SB.Moments.note) SB.Moments.note(state, live.showId, ev.id, optionId);   // a week choice about a show, for its night's moment
    return records;
  }

  /* A town deal or a favour coming due (events marked town: true or payback: true): the engine answers, nothing is applied
   * twice (each option's effects are NOTHING). The CHOICE record comes first, then the engine's own records. The engine's
   * sentence is the result line; a refusal (the hours no longer fit, the night went) is the result and the payback stays due. */
  function resolveText(state, decision, live, ev, opt) {
    var res = null, records = [], text = '', ctx = { show: live.showId, bind: live.bind || {}, night: false, out: {} };
    if (ev.payback && live.personId && SB.People && typeof SB.People.payback === 'function') res = SB.People.payback(state, live.personId, opt.id === 'YES');
    else if (ev.town && live.dealId && SB.Rooms && typeof SB.Rooms.answerDeal === 'function') res = SB.Rooms.answerDeal(state, live.dealId, opt.id);
    if (res && res.ok === false) text = res.why || res.text || '';
    else if (res) { text = res.text || ''; records = (res.records || []).slice(); }
    if (!text && !(res && res.ok === false)) text = render((opt.result), SB.Effects.slots(state, ctx), state);
    records.unshift({ t: E.REC.CHOICE, day: today(state), half: (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY',
                      showId: live.showId || null, text: SB.text.off ? '' : text,
                      decisionId: decision.id, eventId: ev.id, optionId: opt.id, chips: [] });
    delete dir(state).live[decision.id];
    return records;
  }

  /* ---------------- the opening ---------------- */

  function script(state) {
    var o = SB.Content.legacy && SB.Content.legacy.opening;
    return o && isArr(o.script) && o.script.length ? o.script : DEFAULT_SCRIPT;
  }

  function startRoom(state) {
    var p = pack(state), packId = null, ids = Object.keys(state.rooms || {}), i;
    if (p && isArr(p.rooms)) p.rooms.forEach(function (r) { if (r.start && !packId) packId = r.id; });
    for (i = 0; i < ids.length; i++) if (packId && state.rooms[ids[i]].packId === packId) return state.rooms[ids[i]];
    for (i = 0; i < ids.length; i++) if (state.rooms[ids[i]].kind === 'HOUSE') return state.rooms[ids[i]];
    return ids.length ? state.rooms[ids[0]] : null;
  }

  function withRole(state, role) {
    var ids = Object.keys(state.people || {}), i;
    for (i = 0; i < ids.length; i++) if ((state.people[ids[i]].roles || []).indexOf(role) >= 0) return ids[i];
    return null;
  }

  /* what the person really charges (people[id].rate), the pack's figure only when there is none */
  function rateOf(state, id, dflt) {
    var p = id && state.people ? state.people[id] : null;
    return p && typeof p.rate === 'number' && p.rate === p.rate ? p.rate : dflt;
  }

  /* the people the opening names (the outgoing booker, sound, security, the host) go by first names in every text and
   * cutscene, so no two of them share one: a later one that would is given another first name of their generation.
   * Its own random stream, so nothing else in the game draws differently. */
  function distinctFirsts(state, ids) {
    var seen = {}, r = SB.rng.make('cast-first:' + String(state.seed || '')), N = SB.Content.names && SB.Content.names.first;
    ids.forEach(function (id) {
      var p = id && state.people ? state.people[id] : null, pool, i, f;
      if (!p || !p.first) return;
      if (seen[p.first.toLowerCase()]) {
        pool = (N && (N[E.GEN_KEY[p.gen]] || N[Object.keys(N)[0]])) || [];
        for (i = 0; i < 60 && pool.length; i++) {
          f = r.pick(pool);
          if (!seen[String(f).toLowerCase()] && !SB.text.blocked(f + ' ' + (p.last || ''))) { p.first = f; break; }
        }
      }
      seen[p.first.toLowerCase()] = true;
    });
  }

  function opening(state) {
    var d = dir(state), p = pack(state), room = startRoom(state), out = withRole(state, 'OUTGOING');
    var sound = withRole(state, 'SOUND'), security = withRole(state, 'SECURITY'), host = room ? room.ownerId : null;
    distinctFirsts(state, [out, host, sound, security]);
    var cast = (p && p.cast) || {}, sl = {
      outgoing: firstName(state, out), outgoingInitial: firstName(state, out).charAt(0),
      bigCity: p && p.whereGo && p.whereGo[0] ? p.whereGo[0].name : '',
      sound: firstName(state, sound), soundRate: rateOf(state, sound, cast.soundRate || C.PAY.SOUND[0]),
      security: firstName(state, security), securityRate: rateOf(state, security, cast.securityRate || C.PAY.SECURITY[0]),
      host: firstName(state, host), room: room ? room.name : '', curfew: room ? SB.time.clock(room.curfew) : ''
    };
    var h = 'legacy.opening.handoff';
    /* a game that is walked through its first show gets the short handoff: the rest is taught a night at a time (spec 14) */
    d.guided = guidedStart(state);
    if (d.guided && SB.text.has(h + '.guided.body')) h += '.guided';
    SB.Effects.post(state, { kind: E.MSG.HANDOFF, fromId: out, fromName: personName(state, out),
                             subject: line(state, h + '.subject', sl), body: line(state, h + '.body', sl), needs: false, keep: true });
    var notes = SB.Content.legacy && SB.Content.legacy.opening && isArr(SB.Content.legacy.opening.notes) ? SB.Content.legacy.opening.notes : [];
    notes.forEach(function (n, i) {
      var t = SB.text.off ? '' : render(n, sl, state);
      SB.Notebook.addNote(state, { page: 'HOW', title: t, body: '', conf: E.CONF.RUMOR, from: out, week: 0, pinned: false });
    });
    /* the handoff introduces the host of the room it hands over: the booker knows them from day one, like sound and security */
    if (host && state.people && state.people[host] && (state.people[host].met === null || state.people[host].met === undefined)) SB.People.meet(state, host, 'HANDOFF');
    d.opening = 0;
    d.cast = { outgoing: out, sound: sound, security: security, host: host, roomId: room ? room.id : null };
    runScript(state, week(state));
  }

  /* an entry the walkthrough leaves out: one marked walkSkip, and the opening week's "give us a show" from the two locals
   * the guided show drafts (the script in SB.Content.legacy.opening predates spec 15 and does not mark them) */
  function walkSkip(e) {
    return !!e.walkSkip || (e.post === 'LOCAL' && (e.week || 0) === 0 && (e.band === 'CLOSER' || e.band === 'KIDS_OPENER'));
  }

  /* Move script entries of weeks up to w out of the script: post day-0 ones now, the rest when their day comes. */
  function runScript(state, w) {
    var d = dir(state), sc = script(state), e, day, walk = walking(state);
    if (d.opening === null || d.opening === undefined) return;
    while (d.opening < sc.length && sc[d.opening].week <= w) {
      e = sc[d.opening];
      day = e.week * 7 + (walk && typeof e.walkDay === 'number' ? e.walkDay : (e.day || 0));
      /* the walkthrough is on: this one is left out, or waits until its show is played (due() lets it go) */
      if (walk && walkSkip(e)) { /* left out: SB.Tutorial puts the two locals in the band stack instead */ }
      else if (walk && e.walkAfter) d.later.push({ day: today(state), what: 'SCRIPT', idx: d.opening, hold: true });
      else if (e.event) {
        day = e.week * 7 + (e.day === undefined ? 1 : e.day);
        d.queue.push({ id: U.newId(state, 'd'), eventId: e.event, day: Math.max(day, today(state)), half: 'NIGHT', bind: null, scripted: true });
      } else if (day <= today(state)) scriptPost(state, e);
      else d.later.push({ day: day, what: 'SCRIPT', idx: d.opening });
      d.opening++;
    }
    if (d.opening >= sc.length) d.opening = null;
  }

  function peerPlace(state) {
    var p = pack(state), z = null, e;
    ((p && p.zones) || []).forEach(function (x) { if (x.kind === 'PEER' && !z) z = x; });
    if (!z) return null;
    e = z.slug && SB.Cities.entry ? SB.Cities.entry(z.slug) : null;
    return { slug: z.slug || null, name: z.name, state: z.state || (e && e.state) || '', lat: e ? e.lat : null, lon: e ? e.lon : null };
  }

  function localBand(state, which) {
    var ids = Object.keys(state.bands || {}).filter(function (id) { var b = state.bands[id]; return b.local && b.stage !== 'ENDED' && b.zoneId === 'city'; });
    if (!ids.length) ids = Object.keys(state.bands || {}).filter(function (id) { return state.bands[id].local; });
    if (!ids.length) return null;
    var d = dir(state), used = d.cast && d.cast.closer ? d.cast.closer : null;
    function ageOf(id) {
      var ms = state.bands[id].members || [], gs = ms.map(function (m) { var p = state.people && state.people[m.personId]; return p ? p.gen : 1; });
      return gs.length ? U.mean(gs) : 1;
    }
    if (which === 'KIDS_OPENER') {
      /* walked through, the band that writes is the kids' band the guide names (SB.Tutorial.cast), so the message the
         player gets and the band they are told to ask are the same one */
      var named = walking(state) && SB.Tutorial && SB.Tutorial.cast ? SB.Tutorial.cast(state).kids : null;
      if (named && state.bands[named] && named !== used) return named;
      var kids = ids.filter(function (id) { return id !== used && ageOf(id) < .5; });
      return kids.length ? kids[0] : ids.filter(function (id) { return id !== used; }).slice(-1)[0] || ids[0];
    }
    var best = null;
    /* walked through, the closer is the one the guide names (SB.Tutorial.cast: a draw that fits the guided room), not the
       town's biggest band */
    var namedC = walking(state) && SB.Tutorial && SB.Tutorial.cast ? SB.Tutorial.cast(state).closer : null;
    if (namedC && state.bands[namedC]) { d.cast = d.cast || {}; d.cast.closer = namedC; return namedC; }
    ids.forEach(function (id) {
      var t = SB.Bands.tier(state, state.bands[id], 'city');
      if (best === null || t > best.t) best = { id: id, t: t };
    });
    d.cast = d.cast || {};
    d.cast.closer = best.id;
    return best.id;
  }

  function weekendNear(state, from, to, wantCalendar) {
    var day, firstSat = null;
    for (day = from; day <= to; day++) {
      var dow = SB.time.dow(day);
      if (dow !== 4 && dow !== 5) continue;
      if (firstSat === null && dow === 5) firstSat = day;
      if (wantCalendar && SB.Effects.calendarEntry(state, 'ANY', day)) return day;
    }
    return firstSat === null ? from : firstSat;
  }

  function scriptPost(state, e) {
    var d = dir(state), day = today(state), spec, res, swapBand, swap, host, from;
    if (e.post === 'REQUEST') {
      /* The spec is the shape SB.Requests.create documents (E3b). */
      spec = { kind: E.REQ_KIND.COLD, template: e.template };
      if (e.first) {
        /* the first show (the walkthrough's): a touring band from the next town over writes the player directly */
        spec.from = 'PEER';
        spec.home = peerPlace(state);
        spec.tier = 1;
        /* the guided first show (Dana texts you through it) is a week and a half out, so the walkthrough is not three
         * weeks of waiting; a player who skipped it gets the month-out dates. The short one reads as short notice, but
         * this band waits for an answer until the night before: the walkthrough holds and confirms the room first. */
        if (e.guided && guidedStart(state)) {
          spec.dates = e.guided.slice();
          spec.replyBy = Math.max(1, e.guided[0] - (e.week * 7 + (e.day || 0)) - 1);
        } else {
          spec.replyBy = 7;          // L.10/L.12: a first show two and a half weeks out; this band gives a new booker a week to answer
        }
      } else if (e.template === 'SWAP') {
        spec.kind = E.REQ_KIND.SWAP;
        spec.from = 'PEER';
        spec.home = peerPlace(state);
        spec.tier = 1;
        spec.dates = (e.dates || [31, 32]).slice();
        Object.keys(state.contacts || {}).forEach(function (id) {
          var c = state.contacts[id];
          if (!spec.fromId && spec.home && c.place && (c.place.slug === spec.home.slug || c.place.name === spec.home.name)) spec.fromId = id;
        });
      } else if (e.template === 'OVERSELL') {
        spec.calendar = e.calendar || null;
        spec.dates = [weekendNear(state, day + 21, day + 56, e.calendar === 'ANY')];
        if (e.ask) spec.ask = e.ask;
      } else if (e.template === 'FRIEND') {
        if (e.if === 'SWAP_HOST_OK' && !swapHostOk(state)) return [];
        spec.kind = E.REQ_KIND.REFERRAL;
        spec.from = 'SWAP_CIRCLE';
        swap = firstReq(state);
        swapBand = swap && state.bands ? state.bands[swap.bandId] : null;
        if (swapBand && isArr(swapBand.circle) && swapBand.circle.length && state.bands[swapBand.circle[0]]) spec.bandId = swapBand.circle[0];
        else if (swapBand && swapBand.place) spec.home = swapBand.place;
        spec.referrerId = swapBand ? swapBand.contactId || null : null;
      } else if (e.template === 'RESCUE') {
        spec.kind = E.REQ_KIND.RESCUE;
        spec.lead = (e.lead || [5, 6]).slice();
      }
      if (e.dates && !spec.dates) spec.dates = e.dates.slice();
      if (e.lead && !spec.lead) spec.lead = e.lead.slice();
      res = SB.Effects.request(state, spec);
      if (e.first) d.firstRequestId = res.requestId;
      else if (e.template === 'SWAP') d.swapRequestId = res.requestId;
      return res.records;
    }
    if (e.post === 'LOCAL') {
      from = localBand(state, e.band);
      if (!from) return [];
      var b = state.bands[from], fq = firstReq(state), fd = fq && fq.dates && fq.dates.length ? fq.dates[0] : 31;
      return [SB.Effects.post(state, { kind: E.MSG.BAND, fromId: b.contactId || null, fromName: b.name,
        subject: b.name, body: line(state, SB.Effects.textPath(state, e.path, b.contactId), { band: b.name, date: SB.time.date(fd).d, dow: SB.time.fmt(fd, 'dow') }),
        needs: false, refs: { bandId: from } })];
    }
    if (e.post === 'OWNER') {
      host = d.cast && d.cast.host;
      var room = d.cast && d.cast.roomId && state.rooms ? state.rooms[d.cast.roomId] : null;
      return [SB.Effects.post(state, { kind: E.MSG.ROOM, fromId: host, fromName: personName(state, host),
        subject: room ? room.name : '', body: line(state, SB.Effects.textPath(state, e.path, host), { room: room ? room.name : '', curfew: room ? SB.time.clock(room.curfew) : '',
                                                                       outgoing: firstName(state, d.cast && d.cast.outgoing) }), needs: false })];
    }
    if (e.post === 'CONTACT') {
      from = d.cast && d.cast.outgoing;
      return [SB.Effects.post(state, { kind: E.MSG.CONTACT, fromId: from, fromName: personName(state, from),
        subject: '', body: line(state, SB.Effects.textPath(state, e.path, from), { outgoing: firstName(state, from) }), needs: false })];
    }
    return [];
  }

  /* is this game walked through its first show? (SB.Game.newGame skips the walkthrough before the opening when the
   * start screen said "I've done this before") */
  function guidedStart(state) { var t = state.story && state.story.tutorial; return !(t && t.skipped); }

  /* walking(state): this game is being walked through its first show, and that show has not been played yet. Then
   * nothing else arrives and nothing interrupts (spec 14): the script's walkAfter entries, the week's events and the
   * guaranteed person event all wait. d.guided is written by opening() (the walkthrough itself starts just after it); a
   * save from before it has no d.guided and goes on as it always did. Reads only. */
  function walking(state) {
    /* one definition, SB.Tutorial's (it needs d.guided too): Requests and Chapters ask the same one */
    return !!(SB.Tutorial && SB.Tutorial.walking && SB.Tutorial.walking(state));
  }

  /* written(state, which): has the local band of this script role ('CLOSER', 'KIDS_OPENER') sent its first message?
   * false only while that message is still waiting for its day. Reads only. */
  function written(state, which) {
    var d = state.director, sc = script(state);
    if (!d || !isArr(d.later)) return true;
    return !d.later.some(function (it) { var e = it.what === 'SCRIPT' ? sc[it.idx] : null; return !!e && e.post === 'LOCAL' && e.band === which; });
  }

  /* the first show's request: the band that wrote on day one (an older save: the opening's swap) */
  function firstReqId(state) { var d = dir(state); return d.firstRequestId || d.swapRequestId || null; }
  function firstReq(state) { var id = firstReqId(state); return id && state.requests ? state.requests[id] || null : null; }

  function swapHostOk(state) {
    var q = firstReq(state), s;
    if (!q || !q.showId || !state.shows) return false;
    s = state.shows[q.showId];
    if (!s || s.status !== E.SHOW.PLAYED || !s.result || !s.result.hostScores) return false;
    var h = s.result.hostScores[q.bandId];
    return typeof h === 'number' && h >= 0;
  }

  /* ---------------- the week ---------------- */

  function showsInFlight(state) { return liveShows(state).length; }

  function eligibleWeek(state, ev, w, tiers) {
    var d = dir(state);
    if (ev.when !== 'WEEK' && ev.when !== 'EITHER') return false;
    if (RAISED_ELSEWHERE[ev.id]) return false;
    if (ev.small) return false;                     // small texts come only on a waiting night (smallTonight)
    if (ev.town || ev.payback) return false;        // the town's texts and the favours coming due come only from textsTonight
    if (tiers.indexOf(ev.tier || 'GENTLE') < 0) return false;
    if (typeof d.used[ev.id] === 'number' && w - d.used[ev.id] < (ev.cooldown || 0)) return false;
    if (d.queue.some(function (q) { return q.eventId === ev.id; })) return false;
    return true;
  }

  /* Extra gates for events the engine raises from the world (03-content 8.5). */
  function engineGate(state, ev, bound) {
    var r = rng(state), show = bound && bound.showId && state.shows ? state.shows[bound.showId] : null, p = pack(state), m, st, b;
    if (ev.id === 'STORM_WATCH' || /_STORM_WATCH$/.test(ev.id)) {
      st = p && p.weather && p.weather.storm;
      if (!st) return false;
      m = SB.time.month(today(state));
      if ((st.months || []).indexOf(m) < 0) return false;
      return r.chance((st.peak || []).indexOf(m) >= 0 ? (st.perWeekPeak || 0) : (st.perWeek || 0));
    }
    if (ev.id === 'ROOM_FORGOT') {
      var adv = show && (show.prep && show.prep.advance);
      return r.chance(adv ? C.INCIDENTS.ROOM_FORGOT.advanced : C.INCIDENTS.ROOM_FORGOT.p);
    }
    if (ev.id === 'BAND_DROPS') {
      b = bound && bound.bind && (bound.bind.band || bound.bind.closer);
      var rel = b && state.bands && state.bands[b] && state.bands[b].hid && typeof state.bands[b].hid.rel === 'number' ? state.bands[b].hid.rel : .8;
      return r.chance((1 - rel) * BAND_DROP_K);
    }
    return true;
  }

  function planWeek(state) {
    var d = dir(state), w = week(state), start = w * 7, end = start + 6, r = rng(state), i;
    d.queue = d.queue.filter(function (q) { return q.day >= today(state); });
    runScript(state, w);
    /* follow-ups that fall this week */
    d.followups = d.followups.filter(function (f) {
      if (f.day > end) return true;
      if (r.chance(f.p === undefined ? 1 : f.p)) d.queue.push({ id: U.newId(state, 'd'), eventId: f.eventId, day: Math.max(f.day, today(state)), half: r.chance(.5) ? 'DAY' : 'NIGHT', bind: f.bind || null, followup: true });
      return false;
    });
    if (d.quietWeek === w || w === 0) return;
    if (walking(state)) return;                     // interrupts are off until the guided show is played (spec 14)
    var budget = Math.min(D.minorMax, D.minor + Math.floor(showsInFlight(state) / 2) * D.minorPerTwoShows);
    budget -= d.queue.filter(function (q) { return q.day >= start && q.day <= end; }).length;
    var tiers = w < D.gentleOnlyBeforeWeek ? ['GENTLE'] : ['GENTLE', 'REAL'];
    var hardOk = w >= D.hardNotBeforeWeek && !(D.hardNeverTwoWeeksRunning && d.lastHardWeek !== null && w - d.lastHardWeek <= 1);
    if (hardOk) tiers.push('HARD');
    var hardUsed = 0, all = events(state), takenDays = {};
    d.queue.forEach(function (q) { takenDays[q.day + q.half] = true; });
    for (i = 0; i < budget; i++) {
      var useCity = r.chance(D.cityEventShare);
      var pool = [], weights = [];
      [useCity ? all.city : all.general, useCity ? all.general : all.city].some(function (list) {
        list.forEach(function (ev) {
          if (!eligibleWeek(state, ev, w, hardUsed >= D.hardMax ? tiers.filter(function (t) { return t !== 'HARD'; }) : tiers)) return;
          var bound = bindEvent(state, ev, {});
          if (!bound || !engineGate(state, ev, bound)) return;
          pool.push({ ev: ev, bound: bound });
          weights.push(ev.weight === undefined ? 1 : ev.weight);
        });
        return pool.length > 0;
      });
      if (!pool.length) break;
      var pick = r.weighted(pool, weights);
      if (!pick) break;
      if (pick.ev.tier === 'HARD') hardUsed++;
      var day = placeDay(state, pick.ev, pick.bound, start, end, takenDays), half = r.chance(.5) ? 'DAY' : 'NIGHT';
      if (day === null) continue;
      takenDays[day + half] = true;
      d.queue.push({ id: U.newId(state, 'd'), eventId: pick.ev.id, day: day, half: half, bind: pick.bound.bind, showId: pick.bound.showId });
    }
    guaranteePersonEvent(state, w, start, end, takenDays);
  }

  /* A guided game's waiting weeks (the first show, and the second) each get at least one mid-week person event: somebody texts, three
   * costed choices, a reply after. If the random draw gave this week none, one gentle event bound to a person is added. */
  var PERSON_BINDS = ['person', 'touring', 'band', 'opener', 'closer'];
  function guaranteePersonEvent(state, w, start, end, takenDays) {
    var d = dir(state), r = rng(state), played = 0, wait, all, pool = [], weights = [], pick, day, half, hasOne;
    if (!guidedStart(state) || walking(state)) return;
    Object.keys(state.shows || {}).forEach(function (id) { if (state.shows[id] && state.shows[id].status === E.SHOW.PLAYED) played++; });
    if (played >= 2) return;
    wait = liveShows(state).filter(function (s) { return s.day >= start && s.day <= end + 7; })[0];
    if (!wait) return;
    function personBound(ev) { return (ev.bind || []).some(function (b) { return PERSON_BINDS.indexOf(b) >= 0; }); }
    hasOne = d.queue.some(function (q) {
      var ev = q.day >= start && q.day <= end ? eventById(state, q.eventId) : null;
      return ev && (ev.when === 'WEEK' || ev.when === 'EITHER') && personBound(ev);
    });
    if (hasOne) return;
    all = events(state);
    all.general.concat(all.city).forEach(function (ev) {
      if (!personBound(ev) || !eligibleWeek(state, ev, w, ['GENTLE'])) return;
      var bound = bindEvent(state, ev, {});
      if (!bound || !engineGate(state, ev, bound)) return;
      pool.push({ ev: ev, bound: bound }); weights.push(ev.weight === undefined ? 1 : ev.weight);
    });
    pick = pool.length ? r.weighted(pool, weights) : null;
    if (!pick) return;
    day = placeDay(state, pick.ev, pick.bound, start, end, takenDays);
    if (day === null) return;
    half = r.chance(.5) ? 'DAY' : 'NIGHT';
    takenDays[day + half] = true;
    d.queue.push({ id: U.newId(state, 'd'), eventId: pick.ev.id, day: day, half: half, bind: pick.bound.bind, showId: pick.bound.showId });
  }

  function placeDay(state, ev, bound, start, end, taken) {
    var lo = Math.max(start, today(state)), hi = end, show = bound.showId && state.shows ? state.shows[bound.showId] : null, days = [], d;
    if (show) {
      hi = Math.min(hi, show.day);
      if (ev.if && isArr(ev.if.daysOut)) { lo = Math.max(lo, show.day - ev.if.daysOut[1]); hi = Math.min(hi, show.day - ev.if.daysOut[0]); }
    }
    for (d = lo; d <= hi; d++) if (!taken[d + 'DAY'] || !taken[d + 'NIGHT']) days.push(d);
    return days.length ? rng(state).pick(days) : null;
  }

  function due(state, day, half) {
    if (typeof day !== 'number') SB.fail('Director.due', 'day must be a number');
    var d = dir(state), sc = script(state), i, q, ev, bound, dec;
    /* postponed posts whose day has come. SPEC?: due returns only a Decision, so the MESSAGE records of these posts
     * are not returned; the messages themselves are in the inbox. */
    var later = d.later, walk = walking(state), e;
    d.later = [];
    later.forEach(function (it) {
      if (it.day > day || (it.hold && walk)) { d.later.push(it); return; }
      e = it.what === 'SCRIPT' ? sc[it.idx] : null;
      /* a week event that waited for the guided show: tomorrow night, like any scripted one */
      if (e && e.event) d.queue.push({ id: U.newId(state, 'd'), eventId: e.event, day: day + 1, half: 'NIGHT', bind: null, scripted: true });
      else if (it.what === 'SCRIPT') { if (e) scriptPost(state, e); }
      else SB.Effects.deliverLater(state, it);
    });
    if (walk) {
      /* round 3 (B2 d): once the guided show's flyer is up, one ordinary band request may come in, so a second show can
       * start while the first waits. Everything else stays held. */
      walkRequest(state);
      /* no forced decisions while the first show is walked through, but a small text when the walkthrough lets it */
      return smallTonight(state, day, half);   // (no payback and no deal while walking)
    }
    d.queue.sort(function (a, b) { return a.day - b.day || (a.half === b.half ? 0 : (a.half === 'DAY' ? -1 : 1)); });
    for (i = 0; i < d.queue.length; i++) {
      q = d.queue[i];
      if (q.day > day || (q.day === day && half === 'DAY' && q.half === 'NIGHT')) continue;
      d.queue.splice(i, 1); i--;
      ev = eventById(state, q.eventId);
      if (!ev) continue;
      bound = rebind(state, ev, q);
      if (!bound) continue;
      dec = buildDecision(state, ev, bound, E.DECISION.INTERRUPT, null, day, half);
      d.used[ev.id] = week(state);
      if (ev.tier === 'HARD') d.lastHardWeek = week(state);
      return dec;
    }
    return textsTonight(state, day, half) || smallTonight(state, day, half);
  }

  /* ---------------- round 3: waiting nights (B2 c, d) ---------------- */

  /* SB.Tutorial.lets(state, what): may the walkthrough let this in yet? Missing, or throwing, it is no while walking. */
  function tutLets(state, what) {
    try { return !!(SB.Tutorial && typeof SB.Tutorial.lets === 'function' && SB.Tutorial.lets(state, what)); } catch (e) { return false; }
  }
  function asksOut(state) {
    var a = state.asks || {}, k;
    for (k in a) if (a[k] && a[k].status === 'SENT') return true;
    return false;
  }
  function nothingToAnswer(state) {
    try { return !(SB.Mail && typeof SB.Mail.needsYou === 'function' && (SB.Mail.needsYou(state) || []).length); } catch (e) { return false; }
  }
  function smallChance() { var c = C.SMALL_TEXTS; return c && typeof c.chance === 'number' && c.chance === c.chance ? U.clamp(c.chance, 0, 1) : SMALL_CHANCE; }
  function smallSeen(d) { if (!d.smallSeen || typeof d.smallSeen !== 'object' || isArr(d.smallSeen)) d.smallSeen = {}; return d.smallSeen; }
  /* the refs of a small text, from one show only: every band it names is on that show's bill, the room and its host are the
   * show's own, and {new} is a first name from the small text's own stream. -> { bind, showId } or null */
  function smallBind(state, ev, show) {
    var b = refsFromShow(state, show), r = SB.rng.stream(state, SMALL_STREAM), f = SB.Content.names && SB.Content.names.first, l;
    if (!(ev.bind || []).every(function (ref) { return ref === 'show' || !!b[ref]; })) return null;
    if (!SB.Effects.test(state, ev.if || {}, { show: show, bind: b })) return null;
    l = f && isArr(f[E.GEN_KEY[0]]) ? f[E.GEN_KEY[0]] : [];   // {new} is a kid (her mom's text)
    b.new = l.length ? r.pick(l) : '';
    return { bind: b, showId: show.id };
  }
  /* smallTonight(state, day, half): one small text on an evening when at least one of the player's asks is out and nothing
   * waits for an answer (SB.Mail.needsYou is empty). Rolled once a night (director.smallDay), with the chance C.SMALL_TEXTS
   * .chance; a small text shown once is never shown again (director.smallSeen). While the first show is walked through, only
   * when SB.Tutorial.lets(state, 'SMALL'). -> Decision (an INTERRUPT with small: true) or null */
  function smallTonight(state, day, half) {
    var d = dir(state), seen, all, pool = [], r, pick, dec;
    if (half !== 'NIGHT') return null;
    if (typeof d.smallDay === 'number' && d.smallDay >= day) return null;
    if (typeof d.textDay === 'number' && d.textDay >= day) return null;      // a payback or a deal was put tonight: one text a night
    if (walking(state) && !tutLets(state, 'SMALL')) return null;
    if (!asksOut(state) || !nothingToAnswer(state)) return null;
    d.smallDay = day;
    r = SB.rng.stream(state, SMALL_STREAM);
    if (!r.chance(smallChance())) return null;
    seen = smallSeen(d);
    all = events(state);
    all.general.concat(all.city).forEach(function (ev) {
      if (!ev.small || seen[ev.id] !== undefined) return;
      var shows = liveShows(state), i, bound;
      for (i = 0; i < shows.length; i++) { bound = smallBind(state, ev, shows[i]); if (bound) { pool.push({ ev: ev, bound: bound }); return; } }
    });
    if (!pool.length) return null;
    pick = r.pick(pool);
    seen[pick.ev.id] = day;
    dec = buildDecision(state, pick.ev, pick.bound, E.DECISION.INTERRUPT, null, day, half);
    d.used[pick.ev.id] = week(state);
    d.textDay = day;
    return dec;
  }

  /* does the player have a show of their own tonight (booked or played)? Nothing is put to them then. */
  function showTonight(state, day) {
    return Object.keys(state.shows || {}).some(function (id) {
      var s = state.shows[id];
      return !!s && s.day === day && (s.status === E.SHOW.CONFIRMED || s.status === E.SHOW.PLAYED);
    });
  }

  /* textsTonight(state, day, half): one text on an evening, from a person the player owes or a booker in town (bigger moves
   * B1, B2). First a favour that has come due (SB.People.paybackDue), else a deal (SB.Rooms.dealTonight); the small text
   * is rolled after this when neither comes. At most one a night (director.textDay), none on a night of the player's own show,
   * none while the first show is walked through, and nothing here draws from the Director's own stream.
   * -> Decision (an INTERRUPT) or null */
  function textsTonight(state, day, half) {
    var d = dir(state), due, deal, ev, bound, dec, can, yes;
    if (half !== 'NIGHT' || walking(state)) return null;
    if (typeof d.textDay === 'number' && d.textDay >= day) return null;
    if (showTonight(state, day)) return null;
    due = SB.People && typeof SB.People.paybackDue === 'function' ? SB.People.paybackDue(state, day)[0] : null;
    ev = due ? eventById(state, TEXT_EVENTS[due.kind]) : null;
    if (due && ev) {
      bound = { bind: { person: due.personId }, showId: null };
      if (due.bandId) bound.bind.band = due.bandId;
      dec = buildDecision(state, ev, bound, E.DECISION.INTERRUPT, null, day, half, { hours: due.hours });
      can = SB.People.paybackCan(state, due.personId);
      yes = dec.options.filter(function (o) { return o.id === 'YES'; })[0];
      if (yes && can && can.ok === false) { yes.enabled = false; yes.why = can.why || null; }
      d.live[dec.id].personId = due.personId;
      d.textDay = day;
      d.used[ev.id] = week(state);
      return dec;
    }
    deal = SB.Rooms && typeof SB.Rooms.dealTonight === 'function' ? SB.Rooms.dealTonight(state) : null;
    ev = deal ? eventById(state, TEXT_EVENTS[deal.kind]) : null;
    if (!deal || !ev) return null;
    bound = { bind: { booker: deal.bookerId }, showId: null };
    if (deal.roomId) bound.bind.room = deal.roomId;
    if (deal.kind === 'CLASH' && deal.showId && state.shows && state.shows[deal.showId]) { bound.showId = deal.showId; bound.bind.show = deal.showId; }
    dec = buildDecision(state, ev, bound, E.DECISION.INTERRUPT, null, day, half, { day: deal.day, headliner: deal.headliner || '' });
    d.live[dec.id].dealId = deal.id;
    d.textDay = day;
    d.used[ev.id] = week(state);
    return dec;
  }

  /* walkRequest(state): while the first show is walked through, once SB.Tutorial.lets(state, 'REQUEST') (the guided show's
   * flyer is up), exactly one ordinary band request comes in, for a night SHOW2_GAP (12 to 16) days after the guided show,
   * never under C.VENUE.minLead (bigger moves B5: show 2 is about two weeks out). director.walkRequest holds its id.
   * Nothing else is let through. */
  function walkRequest(state) {
    var d = dir(state), g = null, res, spec, lead, min = (C.VENUE && C.VENUE.minLead) || 6;
    if (d.walkRequest !== undefined && d.walkRequest !== null) return null;
    if (!tutLets(state, 'REQUEST')) return null;
    try { g = SB.Tutorial && typeof SB.Tutorial.showOf === 'function' ? SB.Tutorial.showOf(state) : null; } catch (e) { g = null; }
    spec = { kind: E.REQ_KIND.COLD };
    if (g && typeof g.day === 'number') {
      lead = Math.max(min, g.day - today(state) + SHOW2_GAP[0]);
      spec.lead = [lead, Math.max(lead, g.day - today(state) + SHOW2_GAP[1])];
    }
    res = SB.Effects.request(state, spec) || {};
    d.walkRequest = res.requestId || false;
    return res.requestId || null;
  }

  function rebind(state, ev, q) {
    var b = q.bind, show, ok, conds = ev.if || {}, k;
    if (q.scripted && !b) return bindEvent(state, ev, {}) || bindEvent(state, ev, { skipIf: true });
    if (!b) return bindEvent(state, ev, {});
    show = q.showId || b.show ? state.shows && state.shows[q.showId || b.show] : null;
    if ((q.showId || b.show) && (!show || show.status === E.SHOW.PLAYED || show.status === E.SHOW.CANCELLED)) return null;
    ok = (ev.bind || []).every(function (r) { return r === 'show' ? !!show : !!b[r] && entityExists(state, b[r]); });
    if (!ok) return null;
    if (q.scripted) { conds = {}; for (k in ev.if || {}) if (k !== 'daysOut') conds[k] = ev.if[k]; }
    if (!SB.Effects.test(state, conds, { show: show, bind: b })) return null;
    return { bind: b, showId: show ? show.id : null };
  }

  function entityExists(state, id) {
    return !!((state.bands && state.bands[id]) || (state.people && state.people[id] && (!state.people[id].state || state.people[id].state === 'ACTIVE')) ||
              (state.rooms && state.rooms[id]) || (state.zones && state.zones[id]) || (state.shows && state.shows[id]));
  }

  /* ---------------- the night ---------------- */

  /* the set a night peaks on, as atMinutes places SET:PEAK: the touring band's, else the last */
  function peakIndex(show) {
    var t = (show.bill && show.bill.times) || [], s = slotsOf(show), i, peak = t.length - 1;
    for (i = 0; i < s.length; i++) if (s[i].role === E.BILL_ROLE.TOURING) peak = i;
    return Math.max(0, peak);
  }

  /* ---------------- round 3: the two bets of a night, from the second show on ---------------- */

  function betsConf() {
    var c = (C.NIGHT_FLOW && C.NIGHT_FLOW.bets) || {};
    var h = c.moreIn && isArr(c.moreIn.heads) && c.moreIn.heads.length === 2 ? c.moreIn.heads : BETS.moreIn.heads;
    return { moreIn: { heads: [Math.min(h[0], h[1]), Math.max(h[0], h[1])], trouble: num(c.moreIn && c.moreIn.trouble, BETS.moreIn.trouble) },
             housePA: { squeal: num(c.housePA && c.housePA.squeal, BETS.housePA.squeal), q: num(c.housePA && c.housePA.q, BETS.housePA.q) } };
  }
  /* is this the show the walkthrough is walking the player through? */
  function guidedShow(state, show) {
    var t;
    if (!show || !walking(state)) return false;
    t = SB.Tutorial && typeof SB.Tutorial.showOf === 'function' ? SB.Tutorial.showOf(state) : null;
    return !t || t.id === show.id;
  }
  /* bets are for a booker who has a show behind them: never the first show, guided or not */
  function betsOn(state, show) {
    return !!show && !firstShow(state, show) && !walking(state) && num(state.player && state.player.showsPlayed, 0) >= 1;
  }
  /* An option as it stands tonight: { label, likely, effects, result, bet }. An option may carry `bet: { k, likely, effects,
   * result, heads }`; when bets are on for this show the bet's own likely line, effects and result stand in for the plain ones.
   * An option's `squeal` (PA_SQUEAL) is the share of BETS.housePA.q that answer costs the night: it joins the effects here, so
   * the option's chips and what is applied are the same list. Draws nothing. */
  function optionNow(state, show, o) {
    var b = o && o.bet && typeof o.bet === 'object' && betsOn(state, show) ? o.bet : null, effects = (b && b.effects) || o.effects, q;
    if (typeof o.squeal === 'number' && o.squeal > 0) {
      q = Math.round(betsConf().housePA.q * o.squeal);
      if (q) effects = (effects || []).filter(function (f) { return f.op !== 'NOTHING'; }).concat([{ op: 'SHOW_MOD', key: 'qAdd', v: q }]);
    }
    return { label: (b && b.label) || o.label, likely: (b && b.likely) || o.likely, effects: effects, result: (b && b.result) || o.result, bet: b };
  }
  /* "a few more" let into a full room (the bet): BETS.moreIn.heads more people come through the door and pay, as a wider cap
   * (the model lets in OVERSELL x cap x capMul). Rolled on the show's own stream. -> the effect to apply, or null */
  function moreInEffect(state, show) {
    var room = show.roomId && state.rooms ? state.rooms[show.roomId] : null, B = betsConf(), cap, n;
    if (!room) return null;
    cap = Math.max(1, num(room.hid && room.hid.capReal, num(room.cap, 1)) * num(C.OVERSELL, 1));
    n = SB.rng.stream(state, 'show:' + show.id).int(B.moreIn.heads[0], B.moreIn.heads[1]);
    return n > 0 ? { op: 'SHOW_MOD', key: 'capMul', v: Math.round((1 + n / cap) * 10000) / 10000 } : null;
  }
  /* overCapStop(state, showId, after): a night where more people were let in than the room holds (show.night.overCap). With the
   * chance BETS.moreIn.trouble somebody notices, and the stop comes late the same night (after the minute `after`). Rolled on
   * the show's own stream; SB.Night asks once. -> Decision or null */
  function overCapStop(state, showId, after) {
    var show = state.shows && state.shows[showId], ev, mins, dec, d = dir(state);
    if (!show || !show.night || !show.night.overCap || !betsOn(state, show)) return null;
    if (!SB.rng.stream(state, 'show:' + showId).chance(betsConf().moreIn.trouble)) return null;
    ev = eventById(state, OVER_EVENT);
    if (!ev) return null;
    mins = atMinutes(show, ev.at || 'LATE');
    if (typeof after === 'number' && mins <= after) mins = after + 20;
    dec = buildDecision(state, ev, { bind: refsFromShow(state, show), showId: show.id }, E.DECISION.NIGHT_STOP, mins, show.day, 'NIGHT', null);
    d.used[ev.id] = week(state);
    return dec;
  }
  /* paRisk(state, showId) -> { risk, chance }: a free house PA with nobody on it can squeal during the biggest set. The risk is
   * there when the room has a PA, charges nothing for sound, nobody but the player is on sound, and the player owns no PA of
   * their own; never on a first show. Reads only (the show page says so before the night). */
  function paRisk(state, showId) {
    var show = state.shows && state.shows[showId], room = show && show.roomId && state.rooms ? state.rooms[show.roomId] : null, no = { risk: false, chance: 0 };
    if (!show || !room || !(num(room.pa, 0) > 0) || !betsOn(state, show)) return no;
    if (num(room.soundFee, 0) > 0) return no;                                             // the room's own sound person is paid
    if (show.crew && show.crew.sound && show.crew.sound !== 'player') return no;          // somebody is on the board
    if (SB.Gear && typeof SB.Gear.has === 'function' && SB.Gear.has(state, 'PA')) return no;
    return { risk: true, chance: betsConf().housePA.squeal };
  }

  function atMinutes(show, at) {
    var b = show.bill || {}, t = b.times || [], s = slotsOf(show), i, peak = t.length - 1;
    for (i = 0; i < s.length; i++) if (s[i].role === E.BILL_ROLE.TOURING) peak = i;
    switch (at) {
      case 'DOORS': return b.doors || (t[0] || 1200) - C.SET.doorsLead;
      case 'SET:1': return t[0] || b.doors || 1200;
      case 'CHANGEOVER': return t.length > 1 ? t[1] - C.SET.changeover : (t[0] || 1200) + C.SET.def;
      case 'SET:PEAK': return t[Math.max(0, peak)] || t[0] || 1200;
      case 'LATE': return (b.ends || (t[t.length - 1] || 1200) + C.SET.def) - 15;
      default: return b.ends || (t[t.length - 1] || 1200) + C.SET.def;
    }
  }

  function crossesClock(state, show, room) {
    var p = pack(state), dow = SB.time.dow(show.day), schoolNight = dow === 6 || dow <= 3, lines = [], t = (show.bill && show.bill.times) || [];
    if (room && room.curfew) lines.push(room.curfew);
    if (room && C.CHANNELS.ADDRESS.kinds.indexOf(room.kind) >= 0) lines.push((p && p.rules && p.rules.quiet) || 1320);
    if (schoolNight) { lines.push(C.CLOCK.kidsSchoolNight); lines.push(C.CLOCK.middleWeeknight); }
    lines.push(C.CLOCK.oldHeads);
    return t.some(function (s) { return lines.some(function (L) { return s <= L && s + 15 > L; }); });
  }

  function incidentP(state, show, room, kind, demand) {
    var I = C.INCIDENTS[kind], p = pack(state), t = (show.bill && show.bill.times) || [], full = show.door && show.door.address === 'FULL';
    var cap = room ? Math.max(1, room.cap || 1) : 1, heads = demand && typeof demand.heads === 'number' ? demand.heads : 0, x, sk;
    /* security on the night makes a fight, a crowd at the gate and theft rarer (C.SECURITY) */
    var sec = show.crew && show.crew.security && C.SECURITY.incidents.indexOf(kind) >= 0 ? C.SECURITY.pMul : 1;
    if (!I) return 0;
    switch (kind) {
      case 'NOISE':
        if (!room || I.kinds.indexOf(room.kind) < 0) return 0;
        x = I.p;
        var nb = (show.jobs || []).map(function (j) { return state.jobs && state.jobs[j]; }).filter(function (j) { return j && j.type === 'NEIGHBORS'; });
        if (nb.length && nb.every(function (j) { return j.status !== 'DONE' && !j.waived; })) x *= I.notTold;
        var quiet = (p && p.rules && p.rules.quiet) || room.curfew || 1320;
        if (t.some(function (s) { return s > quiet; })) x *= I.pastQuiet;
        if (heads > cap) x *= I.overCap;
        if (full && C.CHANNELS.ADDRESS.kinds.indexOf(room.kind) >= 0) x *= C.CHANNELS.ADDRESS.noise;
        return x;
      case 'FIGHT': sk = (room ? room.sketch || 0 : 0) + (full ? C.CHANNELS.ADDRESS.sketch : 0); return I.p * (1 + sk / I.sketchDiv) * sec;
      case 'THEFT': sk = (room ? room.sketch || 0 : 0) + (full ? C.CHANNELS.ADDRESS.sketch : 0); return I.p * (1 + sk / I.sketchDiv) * sec;
      case 'PA_FAIL':
        var snd = show.crew && show.crew.sound && state.people && state.people[show.crew.sound];
        var skill = snd && snd.hid && snd.hid.skill ? snd.hid.skill.SOUND || 0 : 0;
        return I.p * (1 - ((room && room.pa) || 0)) * (skill >= I.skilledAt ? I.skilled : 1);
      case 'OVER_CAP':
        x = heads / cap;
        return (x >= I.above ? I.pAbove : (x >= I.from ? I.p : 0)) * sec;
      case 'HURT':
        return slotsOf(show).some(function (s) { var b = state.bands && state.bands[s.bandId]; return b && C.ROOM_GENRE.pit.indexOf(b.genre) >= 0; }) ? I.pit : I.p;
    }
    return 0;
  }

  function nightChance(state, ev, show, room, demand, ctx) {
    var risk = ev.risk, x, V = vibeConf(), vibe, inf;
    if (!risk) x = NIGHT_P_NO_RISK * (ev.weight === undefined ? 1 : ev.weight);
    else {
      x = risk.incident ? incidentP(state, show, room, risk.incident, demand) : (risk.base || 0);
      (risk.mul || []).forEach(function (m) { if (SB.Effects.test(state, m.if, ctx)) x *= m.x; });
      /* spec 15 section 2: a band booked after the vet flagged it makes trouble likelier that night */
      if (risk.incident && SB.Vet && SB.Vet.anywayRisk) x += num(SB.Vet.anywayRisk(state, show), 0);
    }
    /* spec 15 section 6: a flyer without the house line at a house or a DIY room makes the disrespect moment likelier */
    if (ev.id === 'DISRESPECT') {
      if (room && (room.kind === 'HOUSE' || room.kind === 'DIY') && !flyerHas(state, show, 'rules')) x *= num((C.FLYER_INFO && C.FLYER_INFO.rules && C.FLYER_INFO.rules.risk), 1);
      inf = cardInfo(state, show);
      if (inf && typeof inf.riskMul === 'number' && inf.riskMul > 0) x *= inf.riskMul;
    }
    /* spec 15 section 8: a room that knows how things go here (a high vibe) has less trouble */
    vibe = state.player && typeof state.player.vibe === 'number' ? state.player.vibe : V.start;
    if (vibe >= V.riskAt && ((risk && risk.incident) || TROUBLE[ev.id])) x *= V.riskMul;
    return U.clamp(x, 0, 1);
  }

  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  function vibeConf() { return (C.NIGHT_FLOW && C.NIGHT_FLOW.vibe) || { start: 30, riskAt: 60, riskMul: 0.6 }; }
  function cardInfo(state, show) {
    if (!(SB.Card && typeof SB.Card.info === 'function')) return null;
    try { return SB.Card.info(state, show) || null; } catch (e) { return null; }
  }
  /* Was this fact on the flyer? SB.Card.info when it is there, else show.flyer.info, else yes (an old show: everything was on it). */
  function flyerHas(state, show, key) {
    var inf = cardInfo(state, show), fi = show && show.flyer && show.flyer.info;
    if (inf && typeof inf === 'object') {
      if (isArr(inf.missing)) return inf.missing.indexOf(key) < 0 && inf.missing.indexOf(String(key).toUpperCase()) < 0;
      if (inf.on && typeof inf.on[key] === 'boolean') return inf.on[key];
      if (inf.info && typeof inf.info[key] === 'boolean') return inf.info[key];
      if (typeof inf[key] === 'boolean') return inf[key];
    }
    if (fi && typeof fi[key] === 'boolean') return fi[key];
    return true;
  }
  /* Night events that can only happen on some nights, beyond what the condition language says */
  function nightAllowed(state, ev, show, room) {
    if (ev.id === 'TURNED_AWAY') return !!(show.door && show.door.ages && show.door.ages !== 'ALL') && !flyerHas(state, show, 'ages');
    return true;
  }

  function nightStops(state, showId, demand) {
    var show = state.shows && state.shows[showId];
    if (!show) SB.fail('Director.nightStops', 'unknown show "' + showId + '"');
    var d = dir(state), r = SB.rng.stream(state, 'show:' + showId), room = show.roomId && state.rooms ? state.rooms[show.roomId] : null;
    var w = week(state), all = events(state), list = all.general.concat(all.city), picks = [], fired = [], hard = false, i;
    var call = show.night && show.night.call ? show.night.call : SB.Forecast.call(state, showId);
    var mid = call && typeof call.mid === 'number' ? call.mid : 0;
    /* spec 15 section 8: three to five calls spread over the night; the walked-through first show has one sure one */
    var NF = (C.NIGHT_FLOW && C.NIGHT_FLOW.stops) || { min: D.nightStops.min, max: D.nightStops.max, first: 1 };
    var first = firstShow(state, show) || walking(state);
    var maxN = first ? NF.first : NF.max, minN = first ? NF.first : NF.min, taken = {};
    /* round 3 (B4 a): the walked-through first show has two or three calm calls (C.NIGHT_FLOW.stops.guided) */
    var guided = guidedShow(state, show), G = isArr(NF.guided) && NF.guided.length === 2 ? NF.guided : GUIDED_STOPS, pr;
    /* doors */
    var present = null, out = null;
    if (SB.Model && typeof SB.Model.night === 'function' && demand) {
      out = SB.Model.night(state, show, demand, show.mods || {}, SB.Forecast.lens(state, E.LENS.TRUTH));
      if (out && out.sets && out.sets[0] && typeof out.sets[0].present === 'number') present = out.sets[0].present;
    }
    if (present === null) present = demand && typeof demand.heads === 'number' ? demand.heads * .6 : 0;
    var doorsQ = present < D.nightStops.doorsUnder * mid || crossesClock(state, show, room);
    /* the count is the player's own (they work the door); a band can still question it on a handshake deal */
    var countQ = !(show.deal && show.deal.written);
    /* night events whose conditions hold */
    list.forEach(function (ev) {
      if (ev.when !== 'NIGHT' && ev.when !== 'EITHER') return;
      if (ev.id === 'DOORS' || ev.id === 'COUNT' || RAISED_ELSEWHERE[ev.id] || ev.at === 'SETTLE' && ev.id === 'DEAL_DISPUTE') return;
      if (typeof d.used[ev.id] === 'number' && ev.cooldown && w - d.used[ev.id] < ev.cooldown) return;
      if (!nightAllowed(state, ev, show, room)) return;
      var bound = bindEvent(state, ev, { show: show });
      if (!bound) return;
      var p = nightChance(state, ev, show, room, demand, { show: show, bind: bound.bind, night: true });
      var hit = r.chance(p);
      if (first) hit = false;                             // the first show: no bad-luck turn (the doors and the count still come)
      fired.push({ ev: ev, bound: bound, p: p, hit: hit, incident: !!(ev.risk && ev.risk.incident) });
    });
    function atOf(item) {
      return item.forced === 'DOORS' ? 'DOORS' : (item.forced === 'COUNT' ? 'SETTLE' : (item.forced === 'DOORS_FULL' ? 'SET:1' : (item.ev.at || 'SET:PEAK')));
    }
    function add(item) {
      if (picks.length >= maxN) return;
      if (picks.some(function (x) { return x.ev.id === item.ev.id; })) return;
      if (item.ev.tier === 'HARD') { if (hard) return; hard = true; }
      picks.push(item);
      taken[atOf(item)] = (taken[atOf(item)] || 0) + 1;
    }
    /* spread over the night: a moment of the night already holding a call is less likely to get another */
    function drawFrom(items, cap, weightOf) {
      items = items.slice();
      while (items.length && picks.length < cap) {
        var it = r.weighted(items, items.map(function (x) { return weightOf(x) / (1 + 2 * (taken[atOf(x)] || 0)); })) || items[0];
        items.splice(items.indexOf(it), 1);
        add(it);
      }
    }
    function forced(id, extra) {
      var ev = eventById(state, id);
      if (ev) add({ ev: ev, bound: { bind: refsFromShow(state, show), showId: show.id }, p: 1, forced: id, extra: extra || null });
    }
    var byP = function (x) { return Math.max(1e-6, x.p); };
    /* the first show that fills the room always meets one gentle stop at the door (a guided first show has no bad-luck turn, so without
     * this nothing could ever slide onto the table) */
    /* round 3: the full-room choice comes whenever the room fills, on any show (it was the first show's alone) */
    var fullCap = room && typeof room.cap === 'number' ? room.cap : 0, fullQ = !!out && fullCap > 0 && (out.turnedAway > 0 || out.heads > fullCap);
    var fullExtra = fullQ ? { cap: Math.round(fullCap), gate: Math.max(5, Math.round(Math.max(out.turnedAway || 0, out.heads - fullCap))) } : null;
    if (guided) {
      maxN = minN = Math.max(1, r.int(Math.min(G[0], G[1]), Math.max(G[0], G[1])));
      if (fullQ) forced('DOORS_FULL', fullExtra);
      if (doorsQ) forced('DOORS');
      if (countQ) forced('COUNT');
      /* the sure one (telling the next band they're on), then other calm moments, spread over the night */
      fired.forEach(function (f) { if (f.ev.id === SURE_FIRST && f.ev.calm) add(f); });
      drawFrom(fired.filter(function (f) { return f.ev.calm === true && !f.incident && f.ev.tier !== 'HARD'; }), maxN,
               function (x) { return x.ev.weight ? x.ev.weight : 1; });
    } else if (first) {
      if (fullQ) forced('DOORS_FULL', fullExtra);
      if (doorsQ) forced('DOORS');
      if (countQ) forced('COUNT');
      /* the sure one: telling the next band they're on */
      if (!picks.length) fired.forEach(function (f) { if (f.ev.id === SURE_FIRST) add(f); });
      if (!picks.length) drawFrom(fired.filter(function (f) { return !f.incident && f.ev.weight !== 0 && (f.ev.tier || 'GENTLE') === 'GENTLE'; }), maxN,
                                  function (x) { return x.ev.weight === undefined ? 1 : x.ev.weight; });
    } else {
      drawFrom(fired.filter(function (f) { return f.hit && f.incident; }), maxN, byP);
      if (doorsQ) forced('DOORS');
      if (countQ) forced('COUNT');
      /* the line down the block is the same choice with the incident behind it: never both on one night */
      if (fullQ && !picks.some(function (x) { return x.ev.id === 'LINE_DOWN_THE_BLOCK'; })) forced('DOORS_FULL', fullExtra);
      /* round 3 (B4 c): a free house PA with nobody on it can squeal during the biggest set (rolled only where the risk is there) */
      pr = paRisk(state, showId);
      if (pr.risk && r.chance(pr.chance)) forced(SQUEAL_EVENT);
      drawFrom(fired.filter(function (f) { return f.hit && !f.incident; }), maxN, byP);
      /* up to the least the night has: gentle and real moments nobody rolled, never an incident and never a second hard one */
      drawFrom(fired.filter(function (f) { return !f.hit && !f.incident && f.ev.weight !== 0 && f.ev.tier !== 'HARD'; }), minN,
               function (x) { return x.ev.weight === undefined ? 1 : x.ev.weight; });
    }
    var cos = 0;
    var decisions = picks.map(function (it) {
      var at = atOf(it);
      var kind = it.forced === 'DOORS' ? E.DECISION.DOORS : (it.forced === 'COUNT' ? E.DECISION.COUNT : E.DECISION.NIGHT_STOP);
      var pk = peakIndex(show);
      /* the doors question comes when the first band is tuned and waiting, with the count the clicker shows at that minute */
      var mins = it.forced === 'DOORS' && out && out.sets && out.sets[0] && typeof out.sets[0].start === 'number' ? out.sets[0].start - 1 : atMinutes(show, at);
      if (it.forced === 'DOORS_FULL' && out && out.sets && out.sets[0] && typeof out.sets[0].start === 'number') mins = out.sets[0].start + 10;
      /* the squeal comes in the middle of the biggest set */
      if (it.forced === SQUEAL_EVENT) mins = out && out.sets && out.sets[pk] && typeof out.sets[pk].start === 'number' ? out.sets[pk].start + 8 : mins + 8;
      /* a second call at a changeover goes to the next changeover */
      if (at === 'CHANGEOVER' && out && out.sets && out.sets.length > 1) {
        var k = Math.min(cos, out.sets.length - 2);
        mins = out.sets[k].end + Math.max(1, Math.round(C.SET.changeover / 2));
        cos += 1;
      }
      var dec = buildDecision(state, it.ev, it.bound, kind, mins, show.day, 'NIGHT', it.forced === 'DOORS' ? { heads: doorsCount(out, present, state, show) } : (it.extra || null));
      dec.atKey = at;
      d.used[it.ev.id] = w;
      return dec;
    });
    decisions.sort(function (a, b) { return (a.at === null ? Infinity : a.at) - (b.at === null ? Infinity : b.at) || AT_ORDER.indexOf(a.atKey) - AT_ORDER.indexOf(b.atKey); });
    if (hard) { d.lastHardWeek = w; if (D.quietAfterHardNight) d.quietWeek = w + 1; }
    for (i = 0; i < decisions.length; i++) delete decisions[i].atKey;
    return decisions;
  }

  /* The scripted first show (the swap of the opening): the opening promises a fair first month, so this one night has no
   * bad luck (no bad weather, no bad draw, no incident) in Model and here. */
  function firstShow(state, show) {
    var d = state.director, id = d ? (d.firstRequestId || d.swapRequestId) : null;
    return !!(show && id && show.requestId === id);
  }

  /* the count on the clicker when the first band is ready: what Night's first ARRIVALS record carries */
  function doorsCount(out, present, state, show) {
    var s0 = out && out.sets && out.sets[0], g, n = 0, ck = null;
    if (!s0 || !s0.byGen || !out.byGen) return Math.round(present || 0);
    for (g = 0; g < 3; g++) n += Math.min(out.byGen[g], s0.byGen[g]);
    /* the clicker is loose (round 3): it shows the door less the few it missed, so the question names that count */
    if (state && show && typeof SB !== 'undefined' && SB.Night && SB.Night.firstClick) { try { ck = SB.Night.firstClick(state, show, out); } catch (e) { ck = null; } }
    return typeof ck === 'number' ? Math.max(0, Math.min(n, ck)) : n;
  }

  /* ---------------- risks ---------------- */

  function risks(state) {
    var out = [], t = today(state), d = dir(state), i;
    var lbl = function (k) { return SB.text.label(k); };
    liveShows(state).forEach(function (s) {
      var room = s.roomId && state.rooms ? state.rooms[s.roomId] : null, fc = state.town && state.town.forecast ? state.town.forecast[s.day] : null;
      if (s.day - t <= C.WEATHER.FORECAST_DAYS && fc && fc !== 'CLEAR' && (fc !== 'RAIN' || (room && room.outdoor)) && (fc !== 'HEAT' || (room && !room.ac))) {
        out.push({ k: 'FORECAST', showId: s.id, text: textFor(state, 'FORECAST', { weather: lbl('weather.' + fc), date: SB.time.fmt(s.day, 'short') },
                                                              lbl('weather.' + fc) + ', ' + SB.time.fmt(s.day, 'short')) });
      }
      if (s.hold && s.hold.rank === 2) {
        out.push({ k: 'SECOND_HOLD', showId: s.id, text: textFor(state, 'SECOND_HOLD', { room: room ? room.name : '', date: SB.time.fmt(s.day, 'short') },
                                                                 (room ? room.name + ', ' : '') + SB.time.fmt(s.day, 'short')) });
      }
    });
    Object.keys(state.asks || {}).forEach(function (id) {
      var a = state.asks[id];
      if (a.status !== 'SENT' || (a.kind !== 'BAND_PLAY' && a.kind !== 'TERMS') || !a.window || a.sentDay === null || a.sentDay === undefined) return;
      if (t - a.sentDay <= a.window.hi) return;
      var b = state.bands && state.bands[a.toId];
      out.push({ k: 'QUIET', showId: a.showId || null, text: textFor(state, 'QUIET', { band: b ? b.name : '' }, b ? b.name : '') });
    });
    if (SB.Jobs && typeof SB.Jobs.tray === 'function') {
      var tray = SB.Jobs.tray(state) || {};
      (tray.thisWeek || []).concat(tray.soon || []).forEach(function (j) {
        if (!j || !j.window || j.window.state !== 'CLOSING') return;
        out.push({ k: 'CLOSING', showId: j.showId || null, text: textFor(state, 'CLOSING', { job: j.label, when: j.window.label }, (j.label || '') + (j.window.label ? ', ' + j.window.label : '')) });
      });
    }
    for (i = 0; i < d.queue.length; i++) {
      var q = d.queue[i], ev = eventById(state, q.eventId);
      if (!ev || !ev.telegraph || q.day - t > 7) continue;
      var sl = SB.Effects.slots(state, { show: q.showId && state.shows && state.shows[q.showId] ? q.showId : null, bind: q.bind || {} });
      out.push({ k: 'TELEGRAPH', showId: q.showId || null, text: render(ev.telegraph, sl, state) });
    }
    return out;
  }

  // SPEC?: the risk kinds other than a telegraph have no content lines; strings.risk.<k> is used when C1 adds it,
  // otherwise the line is put together from existing labels.
  function textFor(state, k, slots, fallback) {
    if (SB.text.off) return '';
    return SB.text.has('strings.risk.' + k) ? SB.text.line('strings.risk.' + k, slots, textRng(state)) : fallback;
  }

  return { opening: opening, planWeek: planWeek, due: due, resolve: resolve, nightStops: nightStops, risks: risks,
           /* extra (not in the manifest) */
           firstShow: firstShow, firstRequestId: firstReqId, walking: walking, written: written, nightChance: nightChance, flyerHas: flyerHas,
           /* round 3 */
           paRisk: paRisk, overCapStop: overCapStop, betsOn: betsOn, guidedShow: guidedShow };
});
