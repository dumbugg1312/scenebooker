/* Scene Booker — engine/story/people.js
 * SB.People: relationships with people, crew, the circle of helpers, favors, helper asks and helper work.
 * Owner: E4. Spec: design/spec/02-engine.md 4b and 7.18; 01-state.md 2.2 (Person). Stream: PEOPLE.
 */
SB.module('People', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;
  var HELPER_ROLES = ['RUNNER', 'ARTIST', 'FLOOR', 'LODGING'];
  /* B2, the favours (design/playtest/round4/bigger/build-calls.md). Move to config.
   * payDays: how long after the show they ask for it back; hours: what HELP and RIDE take of tonight; noTrust and
   * yesTrust: trust (of 100) for saying no and yes; lapseDays: an ask not answered this long after it was due lapses
   * quietly; soundSkill: the mix a friend's PA gets when they have no sound skill of their own. */
  var FAVOUR = { payDays: [10, 24], hours: { HELP: 3, RIDE: 2 }, noTrust: -4, yesTrust: 3, lapseDays: 60, soundSkill: .45 };
  var BILL_MAX = 4;                       // bands on a bill, the same four the bill page allows
  var PAYBACK_AHEAD = 5;                  // a SLOT goes on a show at least this many days out
  var OFFER_KIND = [['SOUND', 'SOUND'], ['LODGING', 'FLOOR'], ['MUSICIAN', 'BAND']];

  /* ---------------- small helpers ---------------- */

  function today(state) { return state.clock ? (state.clock.day || 0) : 0; }
  function nowHalf(state) { return (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY'; }
  function week(state) { return state.clock ? (state.clock.week || 0) : 0; }
  function textRng(state) { return SB.rng.stream(state, E.STREAM.TEXT); }
  function rng(state) { return SB.rng.stream(state, E.STREAM.PEOPLE); }

  function person(state, id, where) {
    if (typeof id !== 'string') SB.fail(where || 'People', 'person id must be a string, got ' + String(id));
    var p = state.people && state.people[id];
    if (!p) SB.fail(where || 'People', 'unknown person "' + id + '"');
    return p;
  }

  function fullName(p) {
    if (!p) return '';
    var n = [p.first, p.last].filter(function (x) { return !!x; }).join(' ');
    return n || p.nick || '';
  }

  function bandName(state, bandId) {
    var b = state.bands && state.bands[bandId];
    return b ? b.name : '';
  }

  function stage(value) {
    var cuts = C.TRUST_STAGES, keys = E.STAGE;
    if (value === null || value === undefined) return keys.STRANGER;
    if (value < cuts[0]) return keys.SOUR;
    if (value < cuts[1]) return keys.STRANGER;
    if (value < cuts[2]) return keys.WORKING;
    if (value < cuts[3]) return keys.TRUSTED;
    return keys.ALLY;
  }

  function trustRecord(state, p, d, k, before, showId) {
    var after = p.rel;
    return { t: E.REC.TRUST, day: today(state), half: nowHalf(state), showId: showId || null, text: '',
             id: p.id, name: fullName(p), d: d, k: k, value: after, stage: stage(after),
             stageChanged: stage(before) !== stage(after) };
  }

  /* Change rel in place. Returns the change actually made. */
  function bump(state, p, d, k) {
    var before = p.rel, start = before === null || before === undefined ? C.HELP.relStart : before;
    if (p.met === null || p.met === undefined) p.met = week(state);
    p.rel = Math.round(U.clamp(start + d, 0, 100));
    p.relLog = p.relLog || [];
    p.relLog.push({ d: d, k: k, week: week(state) });
    if (p.relLog.length > 12) p.relLog.splice(0, p.relLog.length - 12);
    return before;
  }

  function isActive(p) { return !p.state || p.state === E.PERSON_STATE.ACTIVE; }
  function hasRole(p, role) { return (p.roles || []).indexOf(role) >= 0; }

  function liveShow(s) { return s && s.status !== E.SHOW.PLAYED && s.status !== E.SHOW.CANCELLED; }

  /* The band id of a show's headliner: the one the show goes by (SB.Jobs.showName), else the old last-slot rule. */
  function headlinerId(state, show) {
    var slots = (show && show.bill && show.bill.slots) || [], n = SB.Jobs && typeof SB.Jobs.showName === 'function' ? SB.Jobs.showName(state, show) : null, i, b;
    if (n) for (i = 0; i < slots.length; i++) { b = state.bands && state.bands[slots[i].bandId]; if (b && b.name === n) return slots[i].bandId; }
    return slots.length ? slots[slots.length - 1].bandId : null;
  }

  /* The genre the top of the bill is known for: the first band of the billing order, else a touring slot. */
  function topGenre(state, show) {
    if (!show || !show.bill) return null;
    var id = (show.bill.billing && show.bill.billing[0]) || null, i;
    if (!id) {
      for (i = 0; i < (show.bill.slots || []).length; i++) if (show.bill.slots[i].role === E.BILL_ROLE.TOURING) id = show.bill.slots[i].bandId;
      if (!id) id = headlinerId(state, show);
    }
    var b = id && state.bands && state.bands[id];
    return b ? b.genre : null;
  }

  /* True when the person is on the crew of a live show that day, other than showId. */
  function busyOn(state, personId, day, showId) {
    var ids = Object.keys(state.shows || {}), i, s, c;
    for (i = 0; i < ids.length; i++) {
      s = state.shows[ids[i]];
      if (!liveShow(s) || s.id === showId || s.day !== day || !s.crew) continue;
      c = s.crew;
      if (c.sound === personId || c.security === personId || c.floor === personId || c.lodging === personId) return true;
    }
    return false;
  }

  function slotsFor(state, p, show, extra) {
    var room = show && show.roomId && state.rooms ? state.rooms[show.roomId] : null, k, o = {
      person: p ? p.first : '', name: p ? fullName(p) : '',
      date: show ? SB.time.date(show.day).d : null, dow: show ? SB.time.fmt(show.day, 'dow') : '',
      dateLong: show ? SB.time.fmt(show.day, 'long') : '',
      room: room ? room.name : '', show: room ? room.name : '',
      band: show ? bandName(state, (show.bill && show.bill.billing && show.bill.billing[0]) || headlinerId(state, show)) : ''
    };
    if (extra) for (k in extra) o[k] = extra[k];
    return o;
  }

  function say(state, path, slots, speakerId) {
    if (speakerId && SB.Effects && typeof SB.Effects.textPath === 'function') path = SB.Effects.textPath(state, path, speakerId);
    return SB.text.has(path) ? SB.text.line(path, slots, textRng(state)) : '';
  }

  /* ---------------- views ---------------- */

  function get(state, personId) { return person(state, personId, 'People.get'); }

  function rel(state, personId) {
    var p = person(state, personId, 'People.rel');
    var v = p.rel === undefined ? null : p.rel;
    return { value: v, stage: stage(v) };
  }

  function card(state, personId) {
    var p = person(state, personId, 'People.card'), where = '', origin = null, owedText = '', z, r;
    reconcile(state, p);
    if (p.zoneId && state.zones && state.zones[p.zoneId]) where = state.zones[p.zoneId].name || '';
    else if (p.place) where = p.place.name + (p.place.state ? ', ' + p.place.state : '');
    if (p.originShowId) {
      r = state.legacy && state.legacy.records && state.legacy.records[p.originShowId];
      z = r ? ((r.story && r.story.name) || r.roomName) : null;
      origin = z || null;
    }
    if (p.favors > 0) owedText = say(state, 'people.owed.THEY_OWE', { person: p.first, n: p.favors });
    else if (p.favors < 0) owedText = say(state, 'people.owed.YOU_OWE', { person: p.first, n: -p.favors });
    return {
      id: p.id, name: fullName(p), nick: p.nick || null, gen: p.gen, roles: (p.roles || []).slice(),
      bands: (p.bands || []).map(function (b) { return { bandId: b, name: bandName(state, b) }; }),
      rel: rel(state, personId), taste: p.taste ? U.copy(p.taste) : null, wants: p.wants || null, rate: p.rate || 0,
      owed: { favors: p.favors || 0, text: owedText }, last: (p.lastOutcomes || []).slice(), lastReport: p.lastReport || null,
      origin: origin, listed: !!p.listed, where: where,
      offer: p.offer ? U.copy(p.offer) : null, payback: p.payback ? U.copy(p.payback) : null
    };
  }

  function crew(state, role, showId) {
    var R = String(role || '').toUpperCase(), show = showId ? (state.shows && state.shows[showId]) : null, out = [];
    if (R !== 'SOUND' && R !== 'SECURITY') SB.fail('People.crew', 'role must be sound or security, got ' + String(role));
    if (showId && !show) SB.fail('People.crew', 'unknown show "' + showId + '"');
    Object.keys(state.people || {}).forEach(function (id) {
      var p = state.people[id], known = null;
      if (!isActive(p) || !hasRole(p, R) || p.met === null || p.met === undefined) return;
      if (SB.Notebook && typeof SB.Notebook.range === 'function') known = SB.Notebook.range(state, 'person:' + id);
      out.push({ personId: id, name: fullName(p), rate: p.rate || 0, rel: rel(state, id),
                 busy: show ? busyOn(state, id, show.day, show.id) : false, known: known });
    });
    return out;
  }

  function circleMax(state) {
    var pl = state.player || {};
    if ((pl.stage || 1) < C.STAGE_HELPERS) return 0;
    return Math.min(C.CIRCLE.max, C.CIRCLE.base + Math.floor((pl.name || 0) / C.CIRCLE.perName));
  }

  function circleIds(state) {
    var max = circleMax(state), ids = [];
    if (!max) return ids;
    Object.keys(state.people || {}).forEach(function (id) {
      var p = state.people[id], i;
      if (!isActive(p) || p.met === null || p.met === undefined || p.listed) return;
      for (i = 0; i < HELPER_ROLES.length; i++) if (hasRole(p, HELPER_ROLES[i])) { ids.push(id); return; }
    });
    return ids.slice(0, max);
  }

  function circle(state) {
    return { max: circleMax(state), people: circleIds(state).map(function (id) { return card(state, id); }) };
  }

  /* ---------------- internals ---------------- */

  function adjust(state, personId, d, k) {
    var p = person(state, personId, 'People.adjust');
    if (typeof d !== 'number' || !isFinite(d)) SB.fail('People.adjust', 'd must be a number');
    var before = bump(state, p, d, k || 'EVENT');
    return trustRecord(state, p, d, k || 'EVENT', before, null);
  }

  function favor(state, personId, d) {
    var p = person(state, personId, 'People.favor');
    if (typeof d !== 'number' || !isFinite(d)) SB.fail('People.favor', 'd must be a number');
    p.favors = Math.round((p.favors || 0) + d);
  }

  function meet(state, personId, where) {
    var p = person(state, personId, 'People.meet'), before = p.rel === undefined ? null : p.rel, d = 0;
    if (before === null) {
      p.rel = C.HELP.relStart;
      p.met = week(state);
      d = C.HELP.relStart;
      p.relLog = p.relLog || [];
      p.relLog.push({ d: d, k: 'MET', week: week(state) });
    } else if (p.met === null || p.met === undefined) p.met = week(state);
    var r = trustRecord(state, p, d, 'MET', before === null ? 0 : before, null);
    r.where = where || null;
    return r;
  }

  var WAIT_KEY = { CREW: 'HELPER', HELPER_JOB: 'HELPER', LODGING: 'HELPER', BORROW: 'HELPER' };

  function askShow(state, ask) {
    var pl = ask.payload || {}, sid = pl.showId || ask.showId || null, j;
    if (!sid && pl.jobId && state.jobs && state.jobs[pl.jobId]) { j = state.jobs[pl.jobId]; sid = j.showId; }
    return sid && state.shows ? state.shows[sid] || null : null;
  }

  function helperRoleFor(state, p, jobType) {
    var cfg = C.JOBS[jobType] || {}, i;
    if (cfg.helper && cfg.helper !== 'CIRCLE' && hasRole(p, cfg.helper)) return cfg.helper;
    if (cfg.helper && cfg.helper !== 'CIRCLE') return cfg.helper;
    for (i = 0; i < HELPER_ROLES.length; i++) if (hasRole(p, HELPER_ROLES[i])) return HELPER_ROLES[i];
    return 'RUNNER';
  }

  function answerAsk(state, ask, phase) {
    if (!ask || typeof ask !== 'object') SB.fail('People.answerAsk', 'ask must be an Ask');
    if (!WAIT_KEY[ask.kind]) SB.fail('People.answerAsk', 'People does not answer asks of kind ' + ask.kind);
    var p = person(state, ask.toId, 'People.answerAsk'), pl = ask.payload || {}, show = askShow(state, ask);
    var job = pl.jobId && state.jobs ? state.jobs[pl.jobId] : null, role, path, status, text, r, yes, g, w;
    if (phase === 'SEND') {
      r = rng(state);
      w = C.WAIT[WAIT_KEY[ask.kind]];
      if (ask.kind === 'HELPER_JOB' && job && (C.JOBS[job.type] || {}).helper === 'ARTIST') w = C.WAIT.ARTIST;
      var days = r.range(w.days[0], w.days[1] + 1e-9);
      if (!isActive(p)) return { days: days, will: E.ASK_STATUS.NO, counter: null };
      if (ask.kind === 'CREW' && show && busyOn(state, p.id, show.day, show.id)) return { days: days, will: E.ASK_STATUS.NO, counter: null };
      if (ask.kind === 'BORROW' && (pl.amount || 0) > C.MONEY.BORROW.max) return { days: days, will: E.ASK_STATUS.NO, counter: null };
      /* the crew the handoff introduced do the opening's first show (the fair first month): no coin flip on sound */
      if (ask.kind === 'CREW' && show && SB.Director && SB.Director.firstShow && SB.Director.firstShow(state, show)) {
        p.asked = (p.asked || 0) + 1;
        return { days: days, will: E.ASK_STATUS.YES, counter: null };
      }
      yes = C.HELP.yes.base + C.HELP.yes.perRel * ((p.rel === null || p.rel === undefined ? C.HELP.relStart : p.rel) / 100);
      g = topGenre(state, show);
      if (g && p.taste) {
        if ((p.taste.loves || []).indexOf(g) >= 0) yes += C.HELP.yes.lovesBill;
        if (p.taste.wont === g) yes += C.HELP.yes.wontTouch;
      }
      if ((p.asked || 0) > C.HELP.yes.oftenPerMonth) yes += C.HELP.yes.askedOften;
      if (ask.kind === 'CREW') yes += 0.25;
      p.asked = (p.asked || 0) + 1;
      if (w.silent && r.chance(w.silent)) return { days: days, will: E.ASK_STATUS.SILENT, counter: null };
      return { days: days, will: r.chance(U.clamp(yes, 0, 1)) ? E.ASK_STATUS.YES : E.ASK_STATUS.NO, counter: null };
    }
    if (phase !== 'DELIVER') SB.fail('People.answerAsk', 'phase must be SEND or DELIVER');
    status = (ask.hid && ask.hid.will) || E.ASK_STATUS.NO;
    if (status === E.ASK_STATUS.YES && !isActive(p)) status = E.ASK_STATUS.NO;
    if (status === E.ASK_STATUS.YES && ask.kind === 'CREW' && show && busyOn(state, p.id, show.day, show.id)) status = E.ASK_STATUS.NO;
    var yn = status === E.ASK_STATUS.YES ? 'YES' : 'NO';
    if (ask.kind === 'CREW') path = 'people.crew.' + (String(pl.role || 'sound').toUpperCase() === 'SECURITY' ? 'SECURITY' : 'SOUND') + '.' + yn;
    else if (ask.kind === 'LODGING') path = 'people.helper.LODGING.' + yn;
    else if (ask.kind === 'HELPER_JOB') { role = helperRoleFor(state, p, job ? job.type : null); path = 'people.helper.' + role + '.' + yn; }
    else path = 'people.borrow.' + yn;   // SPEC?: 03-content 9 names no BORROW lines; used only when C2 adds them.
    /* a crew ask always carries the person's rate: the payload amount, the pay on the payload, or what they charge */
    var amt = pl.amount || (pl.pay && pl.pay.amount) || p.rate || 0;
    text = say(state, path, slotsFor(state, p, show, { amount: amt || null, role: pl.role || '' }), p.id);
    return { status: status, text: text, counter: null, records: [] };
  }

  function perform(state, jobId, personId) {
    var job = state.jobs && state.jobs[jobId];
    if (!job) SB.fail('People.perform', 'unknown job "' + jobId + '"');
    var p = person(state, personId, 'People.perform'), r = rng(state);
    var rely = (p.hid && typeof p.hid.reliability === 'number') ? p.hid.reliability : U.mean(C.HELP.reliability);
    var role = helperRoleFor(state, p, job.type), show = job.showId && state.shows ? state.shows[job.showId] : null;
    var x = r.next(), outcome, effect, g;
    if (!isActive(p)) x = 1;                                  // gone: never does it
    if (x < rely) outcome = E.HELP_OUTCOME.DONE;
    else if (x < rely + (1 - rely) * C.HELP.notDoneShare || !isActive(p)) {
      outcome = r.chance(C.HELP.toldShare) ? E.HELP_OUTCOME.NOT_DONE_TOLD : E.HELP_OUTCOME.NOT_DONE_SILENT;
    } else outcome = E.HELP_OUTCOME.DIFFERENT;
    if (outcome === E.HELP_OUTCOME.DONE) effect = 1;
    else if (outcome === E.HELP_OUTCOME.DIFFERENT) {
      g = topGenre(state, show);
      effect = (role === 'RUNNER' && g && p.taste && (p.taste.loves || []).indexOf(g) >= 0) ? 1.15 : C.HELP.differentEffect;
    } else effect = 0;
    /* SPEC?: 01-state 2.2 gives Person two keys named `last` (the surname and the last eight HELP_OUTCOMEs). The surname
     * keeps `last` (WorldGen writes it, every name reads it); the outcome list is stored as `lastOutcomes` and shown
     * as PersonView.last. */
    p.lastOutcomes = p.lastOutcomes || [];
    p.lastOutcomes.push(outcome);
    if (p.lastOutcomes.length > 8) p.lastOutcomes.splice(0, p.lastOutcomes.length - 8);
    if (effect > 0) { p.jobs = (p.jobs || 0) + 1; bump(state, p, C.HELP.relPerJob, 'JOB_DONE'); }
    var route = job.type === 'FLYER_RUN' ? String(job.key || '').split('#')[0] : '';
    var rt = route && SB.Cities && SB.Cities.pack ? (SB.Cities.pack(state).derived || {}).routeById : null;
    var spots = rt && rt[route] && rt[route].spots ? rt[route].spots.map(function (s) { return s.label; }) : [];
    var text = say(state, 'people.helper.' + role + '.' + outcome,
                   slotsFor(state, p, show, { route: rt && rt[route] ? rt[route].name : route, spots: spots.slice(0, 3),
                                              skipped: spots.length > 1 ? spots[spots.length - 1] : '', reason: '' }), p.id);
    p.lastReport = text || p.lastReport || null;
    return { outcome: outcome, effect: effect, text: text };
  }

  /* ---------------- B2: favours (one offer a person, one payback for it) ---------------- */

  function L(k, slots, fb) { return SB.text.has('strings.' + k) ? SB.text.label(k, slots || {}) : (fb || ''); }
  function offerOf(p) { return p && p.offer && typeof p.offer === 'object' ? p.offer : null; }
  function payOf(p) { return p && p.payback && typeof p.payback === 'object' ? p.payback : null; }
  function bandOf(state, id) { return id && state.bands ? state.bands[id] || null : null; }
  function hasTouring(show) { return ((show.bill && show.bill.slots) || []).some(function (s) { return s.role === E.BILL_ROLE.TOURING; }); }
  function touringName(state, show) {
    var sl = ((show.bill && show.bill.slots) || []).filter(function (s) { return s.role === E.BILL_ROLE.TOURING; })[0];
    return sl ? bandName(state, sl.bandId) : '';
  }
  function sortedPeople(state) { return Object.keys(state.people || {}).sort(); }

  /* the local band this person plays in (or is the contact of), not the player's own and not one that ended */
  function bandOfPerson(state, p) {
    var ids = (p.bands || []).slice(), k, b;
    for (k in (state.bands || {})) { b = state.bands[k]; if (b && b.contactId === p.id && ids.indexOf(k) < 0) ids.push(k); }
    ids.sort();
    for (k = 0; k < ids.length; k++) {
      b = bandOf(state, ids[k]);
      if (b && b.local && !b.isPlayer && (b.endedWeek === null || b.endedWeek === undefined)) return b;
    }
    return null;
  }

  function offer(state, personId) {
    var p = person(state, personId, 'People.offer'), roles = p.roles || [], kind = 'DOOR', i;
    if (offerOf(p)) return p.offer;                                     // one offer a person, ever
    for (i = 0; i < OFFER_KIND.length; i++) if (roles.indexOf(OFFER_KIND[i][0]) >= 0) { kind = OFFER_KIND[i][1]; break; }
    p.offer = { kind: kind, day: today(state), state: 'OPEN', showId: null, bandId: null };
    return p.offer;
  }

  function offerLine(state, p, kind) {
    var path = 'people.favour.' + kind + '.OFFER';
    return SB.text.has(path) ? SB.text.line(path, { name: fullName(p), person: p.first }, SB.rng.make(state.seed + ':offer:' + p.id)) : '';
  }

  /* put the offer back to OPEN: the show went, or the job went to someone else */
  function reopen(state, p) {
    var o = offerOf(p), show = o && o.showId && state.shows ? state.shows[o.showId] : null, j;
    if (!o) return;
    if (o.kind === 'SOUND' && typeof o.rateWas === 'number') { p.rate = o.rateWas; delete o.rateWas; }
    if (o.kind === 'FLOOR' && o.food && show && show.prep && show.status !== E.SHOW.PLAYED) {
      show.prep.food = null;
      (show.jobs || []).forEach(function (id) {
        j = state.jobs && state.jobs[id];
        if (j && j.type === 'FOOD' && j.id === o.food) { j.status = 'PROMISED'; j.doneDay = null; j.timing = null; j.by = null; }
      });
    }
    delete o.food;
    if (o.state === 'TAKEN') favor(state, p.id, 1);
    o.state = 'OPEN'; o.showId = null;
  }

  /* is the person still doing what they said for that show? */
  function stillOn(p, show, o) {
    var c = show.crew || {};
    if (o.kind === 'DOOR') return c.floor === p.id;
    if (o.kind === 'SOUND') return c.sound === p.id;
    if (o.kind === 'FLOOR') return c.lodging === p.id;
    return ((show.bill && show.bill.slots) || []).some(function (s) { return s.bandId === o.bandId; });
  }

  /* lazily: a taken offer whose show was cancelled, or whose job went to someone else, goes back to OPEN */
  function reconcile(state, p) {
    var o = offerOf(p), show;
    if (!o || o.state !== 'TAKEN') return;
    show = o.showId && state.shows ? state.shows[o.showId] : null;
    if (!show || show.status === E.SHOW.CANCELLED || (show.status !== E.SHOW.PLAYED && !stillOn(p, show, o))) reopen(state, p);
  }

  function crewAskOpen(state, show, role) {
    var k, a;
    for (k in (state.asks || {})) {
      a = state.asks[k];
      if (a.kind === 'CREW' && a.showId === show.id && a.payload && String(a.payload.role || '').toLowerCase() === role &&
          (a.status === 'QUEUED' || a.status === 'SENT' || a.status === 'YES')) return true;
    }
    return false;
  }

  /* can this person's offer be taken up for this show?  -> { ok, code, why } */
  function canTake(state, p, show) {
    var o = offerOf(p), c, slots, b, k, no = function (code, key, slots2) { return { ok: false, code: code, why: L('favour.why.' + key, slots2 || { name: p.first }) }; };
    if (!o || o.state === 'DONE') return no(E.REFUSE.INVALID, 'NONE');
    if (o.state === 'TAKEN') return no(E.REFUSE.ALREADY, 'TAKEN');
    if (!show || !liveShow(show) || show.night || (typeof show.day === 'number' && show.day < today(state))) return no(E.REFUSE.LOCKED, 'LIVE');
    if (busyOn(state, p.id, show.day, show.id)) return no(E.REFUSE.BUSY, 'BUSY');
    c = show.crew || {};
    slots = (show.bill && show.bill.slots) || [];
    if (o.kind === 'DOOR') {
      if (c.floor && c.floor !== 'player') return no(E.REFUSE.TAKEN, 'DOOR');
    } else if (o.kind === 'SOUND') {
      if (c.sound || crewAskOpen(state, show, 'sound')) return no(E.REFUSE.TAKEN, 'SOUND');
    } else if (o.kind === 'FLOOR') {
      if (!hasTouring(show)) return no(E.REFUSE.INVALID, 'FLOOR');
      if (c.lodging && c.lodging !== 'player') return no(E.REFUSE.TAKEN, 'FLOOR_TAKEN');
    } else if (o.kind === 'BAND') {
      if (show.bill && show.bill.locked) return no(E.REFUSE.LOCKED, 'BILL_LOCKED');
      if (slots.length >= BILL_MAX) return no(E.REFUSE.TOO_MANY, 'FULL');
      b = bandOfPerson(state, p);
      if (b) {
        for (k = 0; k < slots.length; k++) if (slots[k].bandId === b.id) return no(E.REFUSE.ALREADY, 'ON_BILL');
        if (SB.Bands && SB.Bands.isFree && !SB.Bands.isFree(state, b.id, show.day)) return no(E.REFUSE.BUSY, 'BAND_BUSY');
      }
    }
    return { ok: true, code: null, why: '' };
  }

  function offers(state, showId) {
    var show = showId && state.shows ? state.shows[showId] || null : null, out = [];
    sortedPeople(state).forEach(function (id) {
      var p = state.people[id], o, can;
      if (!p || !isActive(p) || !offerOf(p)) return;
      reconcile(state, p);
      o = p.offer;
      if (o.state === 'OPEN' || (o.state === 'TAKEN' && showId && o.showId === showId)) {
        can = show && o.state === 'OPEN' ? canTake(state, p, show) : { ok: false, why: '' };
        out.push({ personId: id, name: fullName(p), kind: o.kind, line: offerLine(state, p, o.kind), day: o.day, state: o.state, showId: o.showId,
                   can: !!can.ok, why: can.ok ? '' : can.why });
      }
    });
    return out.sort(function (a, b) { return a.day - b.day || (a.personId < b.personId ? -1 : 1); });
  }

  function takeUp(state, personId, showId) {
    var p = person(state, personId, 'People.takeUp'), o = offerOf(p), show = showId && state.shows ? state.shows[showId] : null, chk, band = null, bid = null, extra = {}, fed = null;
    if (!o || o.state === 'DONE') return U.no(E.REFUSE.INVALID, L('favour.why.NONE', { name: p.first }));
    reconcile(state, p);
    if (!show) return U.no(E.REFUSE.INVALID, L('favour.why.LIVE', { name: p.first }));
    chk = canTake(state, p, show);
    if (!chk.ok) return U.no(chk.code, chk.why);
    if (o.kind === 'DOOR') SB.Shows.assignCrew(state, showId, 'floor', p.id);
    else if (o.kind === 'SOUND') {
      /* a friend's PA is free for this one night: the settle prices sound from the person's rate (crewPay), so the rate
       * is put to 0 until the show is played (afterShow gives it back) */
      if (typeof p.rate === 'number' && p.rate > 0) { o.rateWas = p.rate; p.rate = 0; }
      if (!p.hid) p.hid = {};
      if (!p.hid.skill) p.hid.skill = {};
      if (typeof p.hid.skill.SOUND !== 'number') p.hid.skill.SOUND = FAVOUR.soundSkill;
      SB.Shows.assignCrew(state, showId, 'sound', p.id);
    } else if (o.kind === 'FLOOR') {
      SB.Shows.assignCrew(state, showId, 'lodging', p.id);
      if (show.deal && show.deal.meal && show.prep && (show.prep.food === null || show.prep.food === undefined)) {
        show.prep.food = today(state);
        (show.jobs || []).forEach(function (id) {
          var j = state.jobs && state.jobs[id];
          if (j && j.type === 'FOOD' && (j.status === 'TODO' || j.status === 'PLANNED' || j.status === 'PROMISED' || j.status === 'WAITING')) {
            j.status = 'DONE'; j.doneDay = today(state); j.timing = 'ON_TIME'; j.by = p.id; fed = j.id;
          }
        });
        o.food = fed || true;
      }
      extra.band = touringName(state, show);
    } else if (o.kind === 'BAND') {
      band = bandOfPerson(state, p);
      if (!band && o.bandId) band = bandOf(state, o.bandId);
      if (!band && SB.WorldGen && typeof SB.WorldGen.band === 'function') {
        bid = SB.WorldGen.band(state, { memberIds: [p.id], zoneId: 'city', tier: 0, stage: 'NEW', how: '' });
        band = bandOf(state, bid);
      }
      if (!band) return U.no(E.REFUSE.INVALID, L('favour.why.BAND_BUSY', { name: p.first }));
      SB.Shows.addBand(state, showId, band.id, { role: 'LOCAL', pay: 'FREE', fee: 0, want: 'OPEN' });     // not an ask: the yes rates stay as they are
      o.bandId = band.id; extra.band = band.name;
    }
    o.state = 'TAKEN'; o.showId = showId; o.taken = today(state);
    favor(state, p.id, -1);
    return U.yes({ records: [], kind: o.kind, bandId: o.bandId || null,
                   text: say(state, 'people.favour.' + o.kind + '.TAKEN', slotsFor(state, p, show, extra)) });
  }

  /* which of the player's shows a band could be put on: at least PAYBACK_AHEAD days out, room on the bill, band free that night */
  function slotShow(state, bandId) {
    var best = null, d = today(state) + PAYBACK_AHEAD;
    Object.keys(state.shows || {}).sort().forEach(function (id) {
      var s = state.shows[id], sl = (s.bill && s.bill.slots) || [], i;
      if (!liveShow(s) || s.night || s.day < d || (s.bill && s.bill.locked) || sl.length >= BILL_MAX) return;
      for (i = 0; i < sl.length; i++) if (sl[i].bandId === bandId) return;
      if (SB.Bands && SB.Bands.isFree && !SB.Bands.isFree(state, bandId, s.day)) return;
      if (!best || s.day < best.day) best = s;
    });
    return best;
  }

  /* lapse what was never asked for, quietly */
  function lapse(state, p, day) {
    var q = payOf(p);
    if (q && q.state === 'DUE' && day - q.due > FAVOUR.lapseDays) { q.state = 'LAPSED'; favor(state, p.id, 1); }
  }

  function paybackDue(state, day) {
    var out = [];
    if (typeof day !== 'number') day = today(state);
    sortedPeople(state).forEach(function (id) {
      var p = state.people[id], q = payOf(p), b;
      if (!q || !isActive(p)) return;
      lapse(state, p, day);
      if (q.state !== 'DUE' || q.due > day) return;
      if (q.kind === 'SLOT' && !slotShow(state, q.bandId)) return;      // it waits for a show with room
      b = bandOf(state, q.bandId);
      out.push({ personId: id, name: fullName(p), kind: q.kind, due: q.due, bandId: q.bandId || null, band: b ? b.name : '', hours: FAVOUR.hours[q.kind] || 0 });
    });
    return out.sort(function (a, b) { return a.due - b.due || (a.personId < b.personId ? -1 : 1); });
  }

  function paybackCan(state, personId) {
    var p = person(state, personId, 'People.paybackCan'), q = payOf(p), h, fit;
    if (!q || q.state !== 'DUE') return { ok: false, hours: 0, why: L('favour.why.NONE', { name: p.first }) };
    if (q.kind === 'SLOT') return slotShow(state, q.bandId) ? { ok: true, hours: 0, why: '' } : { ok: false, hours: 0, why: L('favour.why.NO_ROOM', { name: p.first }) };
    h = FAVOUR.hours[q.kind] || 0;
    fit = SB.Week && typeof SB.Week.fits === 'function' ? SB.Week.fits(state, h) : { ok: true };
    return { ok: fit.ok !== false, hours: h, why: fit.ok === false ? (fit.why || fit.text || L('favour.why.NO_TIME', { name: p.first })) : '' };
  }

  function payback(state, personId, yes) {
    var p = person(state, personId, 'People.payback'), q = payOf(p), recs = [], show = null, r, h, b, slots;
    if (!q || q.state !== 'DUE') return U.no(E.REFUSE.INVALID, L('favour.why.NONE', { name: p.first }));
    b = bandOf(state, q.bandId);
    if (yes) {
      if (q.kind === 'SLOT') {
        show = slotShow(state, q.bandId);
        if (!show) return U.no(E.REFUSE.INVALID, L('favour.why.NO_ROOM', { name: p.first }));
        SB.Shows.addBand(state, show.id, q.bandId, { role: 'LOCAL', pay: 'SHARE', fee: 0 });
      } else {
        h = FAVOUR.hours[q.kind] || 0;
        r = SB.Week.spend(state, h);
        if (!r || r.ok === false) return r || U.no(E.REFUSE.NO_TIME, L('favour.why.NO_TIME', { name: p.first }));
        recs = recs.concat(r.records || []);
      }
      favor(state, p.id, 1);
      recs.push(adjust(state, p.id, FAVOUR.yesTrust, 'FAVOUR'));
      q.state = 'PAID'; q.paid = today(state);
    } else {
      favor(state, p.id, 1);                                      // the count is cleared, and so is the debt
      recs.push(adjust(state, p.id, FAVOUR.noTrust, 'FAVOUR_NO'));
      q.state = 'REFUSED'; q.paid = today(state);
    }
    slots = slotsFor(state, p, show, { hours: FAVOUR.hours[q.kind] || 0, band: b ? b.name : '' });
    return U.yes({ records: recs, kind: q.kind, text: say(state, 'people.payback.' + q.kind + '.' + (yes ? 'YES' : 'NO'), slots) });
  }

  /* after the show: each favour taken up for it is done, and they will ask for something back */
  function settleFavours(state, show) {
    sortedPeople(state).forEach(function (id) {
      var p = state.people[id], o = offerOf(p), r, bid = null, own;
      if (!o || o.state !== 'TAKEN' || o.showId !== show.id) return;
      reconcile(state, p);
      if (o.state !== 'TAKEN') return;
      if (o.kind === 'SOUND' && typeof o.rateWas === 'number') { p.rate = o.rateWas; delete o.rateWas; }
      o.state = 'DONE'; o.done = today(state);
      own = bandOfPerson(state, p);
      if (o.kind === 'FLOOR' && own) bid = own.id;
      r = rng(state);
      p.payback = { kind: o.kind === 'DOOR' ? 'RIDE' : (o.kind === 'FLOOR' && bid ? 'SLOT' : 'HELP'), due: show.day + r.int(FAVOUR.payDays[0], FAVOUR.payDays[1]),
                    state: 'DUE', bandId: bid, from: o.kind, showId: show.id };
    });
  }

  function afterShow(state, show, outcome) {
    if (!show || typeof show !== 'object') SB.fail('People.afterShow', 'show must be a Show');
    var out = [], seen = {}, c = show.crew || {};
    ['sound', 'security', 'floor', 'lodging'].forEach(function (k) {
      var id = c[k], p, before;
      if (!id || id === 'player' || seen[id] || !(state.people && state.people[id])) return;
      seen[id] = true;
      p = state.people[id];
      p.jobs = (p.jobs || 0) + 1;
      p.lastOutcomes = p.lastOutcomes || [];
      p.lastOutcomes.push(E.HELP_OUTCOME.DONE);
      if (p.lastOutcomes.length > 8) p.lastOutcomes.splice(0, p.lastOutcomes.length - 8);
      before = bump(state, p, C.HELP.relPerJob, 'PAID_ON_THE_DAY');
      out.push(trustRecord(state, p, C.HELP.relPerJob, 'PAID_ON_THE_DAY', before, show.id));
      /* the security person's word on the night: quiet, or what they handled */
      if (k === 'security') {
        var rough = ((outcome && outcome.incidents) || []).some(function (i) { return C.SECURITY.incidents.indexOf(i.kind) >= 0; });
        p.lastReport = say(state, 'people.crew.SECURITY.' + (rough ? 'HANDLED' : 'QUIET'), slotsFor(state, p, show, {}), p.id) || p.lastReport || null;
      }
    });
    /* The faces of the regulars who love what was on the bill become people the player knows. */
    var g = topGenre(state, show);
    ((state.regulars && state.regulars.faces) || []).forEach(function (id) {
      var p = state.people && state.people[id];
      if (!p || !isActive(p) || (p.met !== null && p.met !== undefined)) return;
      if (g && p.taste && (p.taste.loves || []).indexOf(g) >= 0) out.push(meet(state, id, show.id));
    });
    settleFavours(state, show);
    return out;
  }

  function weekly(state) {
    var w = week(state), out = [], monthTurns = SB.time.billsDue(w), oddMonth = SB.time.month(w * 7 + 13) % 2 === 1;
    Object.keys(state.people || {}).forEach(function (id) {
      var p = state.people[id], before, recent, i, d;
      reconcile(state, p);
      lapse(state, p, today(state));
      if (!isActive(p) || p.rel === null || p.rel === undefined) return;
      if ((p.favors || 0) < -C.HELP.favorsOwedMax) {
        before = bump(state, p, -C.HELP.favorsOwedCost, 'FAVORS_OWED');
        out.push(trustRecord(state, p, -C.HELP.favorsOwedCost, 'FAVORS_OWED', before, null));
      }
      if (!monthTurns) return;
      p.asked = 0;
      recent = false;
      for (i = 0; i < (p.relLog || []).length; i++) if (p.relLog[i].week > w - 4 && p.relLog[i].k !== 'DRIFT') recent = true;
      if (recent || p.rel === C.TRUST_DRIFT.toward) return;
      if (p.rel > C.TRUST_DRIFT.slowAbove && oddMonth) return;      // half speed above slowAbove
      d = p.rel > C.TRUST_DRIFT.toward ? -C.TRUST_DRIFT.perMonth : C.TRUST_DRIFT.perMonth;
      bump(state, p, d, 'DRIFT');
    });
    // SPEC?: 7.18's favors "called in (queued for the Director)", people leaving town and the "what they do next" news
    // line have no rate or content path in the contract; they are left out (the smaller behavior).
    return out;
  }

  /* ---------------- trimming (called by SB.Save.trim and SB.Bands.trim) ---------------- */

  /* Which of the ids in `cand` (a map id -> true) appear anywhere in the state outside their own person record, as a
   * value or as a key. The notebook's estimates (keys like 'person:p12') and the random streams do not count. */
  var SKIP_TOP = { notebook: 1, rng: 1, ids: 1 };
  function refsTo(state, cand) {
    var found = {}, k, stack, o, i, v, keys, j;
    function see(x) { if (typeof x === 'string' && cand[x] === true) found[x] = true; }
    stack = [];
    for (k in state) {
      if (SKIP_TOP[k] || !state[k] || typeof state[k] !== 'object') { see(state[k]); continue; }
      if (k === 'people') {
        for (v in state.people) if (cand[v] !== true && state.people[v]) stack.push(state.people[v]);
        continue;
      }
      stack.push(state[k]);
    }
    while (stack.length) {
      o = stack.pop();
      if (Array.isArray(o)) {
        for (i = 0; i < o.length; i++) { v = o[i]; if (typeof v === 'string') { if (cand[v] === true) found[v] = true; } else if (v && typeof v === 'object') stack.push(v); }
        continue;
      }
      keys = Object.keys(o);
      for (j = 0; j < keys.length; j++) {
        if (cand[keys[j]] === true) found[keys[j]] = true;
        v = o[keys[j]];
        if (typeof v === 'string') { if (cand[v] === true) found[v] = true; } else if (v && typeof v === 'object') stack.push(v);
      }
    }
    return found;
  }

  /* Delete people records (and their notebook estimate). */
  function drop(state, ids) {
    var est = state.notebook && state.notebook.est, i;
    for (i = 0; i < ids.length; i++) {
      delete state.people[ids[i]];
      if (est) delete est['person:' + ids[i]];
    }
  }

  /* Architect's ruling on the lifetimes 01-state 3 left out: a person who is not in a band (now or before), does not run
   * a room, has never been met (so is not crew or the circle), is not a face of the regulars, not on the list, and appears
   * nowhere else (a remembered show, a booker, a contact, a message...), and has been so for 52 weeks, is dropped.
   * `idleWeek` is the week the person was first found so. Runs every fourth week (the idle clock is in weeks). */
  var IDLE_WEEKS = 52;
  function trim(state) {
    var all = state.people, wk = week(state), cand = {}, any = false, id, p, found, gone = [];
    if (!all || wk % 4 !== 0) return 0;
    for (id in all) {
      p = all[id];
      if (!p) continue;
      if ((p.bands && p.bands.length) || (p.pastBands && p.pastBands.length) || p.ownerOf || p.listed || p.regularType ||
          (p.rel !== null && p.rel !== undefined) || (typeof p.met === 'number')) { if (p.idleWeek !== undefined) delete p.idleWeek; continue; }
      cand[id] = true; any = true;
    }
    if (!any) return 0;
    found = refsTo(state, cand);
    for (id in cand) {
      p = all[id];
      if (found[id]) { if (p.idleWeek !== undefined) delete p.idleWeek; continue; }
      if (typeof p.idleWeek !== 'number') { p.idleWeek = wk; continue; }
      if (wk - p.idleWeek >= IDLE_WEEKS) gone.push(id);
    }
    drop(state, gone);
    return gone.length;
  }

  return {
    get: get, card: card, rel: rel, adjust: adjust, stage: stage, crew: crew, circle: circle, favor: favor, meet: meet,
    answerAsk: answerAsk, perform: perform, afterShow: afterShow, weekly: weekly,
    /* B2: favours */
    offer: offer, offers: offers, takeUp: takeUp, paybackDue: paybackDue, paybackCan: paybackCan, payback: payback, FAVOUR: FAVOUR,
    /* extras (not in the manifest) */
    trim: trim, refsTo: refsTo, drop: drop
  };
});
