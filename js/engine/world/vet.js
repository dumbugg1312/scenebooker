/* Scene Booker — engine/world/vet.js
 * SB.Vet (spec 15 section 2): checking out a band before you book them. Three checks, each C.VETTING.hours of tonight
 * spent on the spot: LISTEN (their sound), PAGE (their page and old flyers), AROUND (ask around: the answer comes the
 * next morning as a message). A band is vetted when all three are done and the AROUND answer is back. Until then the
 * band gets no INTERESTED reply, no room ask for its show, no TERMS and no BAND_PLAY (Vet.gate, called from Mail).
 * Owner: lane A. Streams: TEXT (lines only); bad news is rolled from the band's id and the game seed (SB.rng.hash).
 *
 * State, made lazily on the band (old saves load: every field is read with a default):
 *   band.vet = { LISTEN: day|null, PAGE: day|null, AROUND: day|null, aroundDue: day|null, aroundBack: day|null,
 *                aroundReq: requestId|null, result: 'CLEAR'|'FLAG'|null, flag: { kind, text }|null, known: bool,
 *                anyway: day|null, warned: day|null }
 *   band.hid.bad = { kind: 'HATE'|'CREEP'|'VIOLENT'|'THIEF', via: 'PAGE'|'AROUND' } | null   (rolled once)
 *
 * The narrowing of the notebook ranges is the old Requests.vet (LISTEN -> LISTEN, PAGE -> CLIP and HISTORY,
 * AROUND -> ASK_AROUND), so q.vetted and q.revealed stay right for older code. A band with no request (a local)
 * is narrowed here with the same C.VET numbers.
 *
 * API: ensure, status, can, run, isVetted, daily, warn, gate, started, markKnown, flagOf, weight, anywayRisk.
 */
SB.module('Vet', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util, V = C.VETTING;

  var CHECKS = ['LISTEN', 'PAGE', 'AROUND'];
  var OLD = { LISTEN: ['LISTEN'], PAGE: ['CLIP', 'HISTORY'], AROUND: ['ASK_AROUND'] };
  var OLD_TO_NEW = { LISTEN: 'LISTEN', CLIP: 'PAGE', HISTORY: 'PAGE', ASK_AROUND: 'AROUND', PAGE: 'PAGE', AROUND: 'AROUND' };
  /* constants kept here (not in config): how bad each kind of bad news is, on Harm's 1 to 3 scale (BOOK_ANYWAY costs);
   * a page that shows a band drawing well under what it says (hid.oversell at least this); slow to answer (hid.rel under) */
  var WEIGHT = { HATE: 3, VIOLENT: 3, CREEP: 2, THIEF: 2 };
  var DRAWS_LESS_AT = 1.3, SLOW_UNDER = 0.45;
  var TWO53 = 9007199254740992;
  var OPEN_REQ = { NEW: true, REPLIED: true, NEGOTIATING: true };
  var VET_KEYS = { live: function (b) { return 'live:' + b; }, cross: function (b) { return 'cross:' + b; },
                   draw: function (b) { return 'draw:' + b + ':city'; }, honest: function (b) { return 'honest:' + b; },
                   rel: function (b) { return 'rel:' + b; } };

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */

  function today(state) { return (state.clock && typeof state.clock.day === 'number') ? state.clock.day : 0; }
  function half(state) { return (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY'; }
  function over(state) { return !!(state.clock && state.clock.phase === 'OVER'); }
  function line(state, path, slots) {
    if (SB.text.off || !SB.text.has(path)) return '';
    return SB.text.line(path, slots || {}, SB.rng.stream(state, E.STREAM.TEXT));
  }
  function no(state, code, path, slots) {
    var why = path ? line(state, path, slots) : '';
    if (!why && SB.text.has('strings.refuse.' + code)) why = SB.text.label('refuse.' + code);
    return U.no(code, why);
  }
  function rec(state, text, bandId, extra) {
    var r = { t: 'NOTE', day: today(state), half: half(state), showId: null, text: text || '',
              learned: { key: 'vet:' + bandId, label: '', from: 0, to: 0, text: text || '', because: SB.time.fmt(today(state), 'short') } }, k;
    for (k in (extra || {})) r[k] = extra[k];
    return r;
  }
  function log(state, records) {
    records = (records || []).filter(Boolean);
    if (records.length && SB.Week && SB.Week.log) SB.Week.log(state, records);
    return records;
  }
  function bandOf(state, bandId, where) {
    var b = bandId && state.bands ? state.bands[bandId] : null;
    if (!b) SB.fail(where || 'Vet', 'unknown band "' + bandId + '"');
    return b;
  }
  function u01(state, tag, id) { return SB.rng.hash(String(state.seed) + ':vet:' + tag + ':' + id) / TWO53; }
  function genrePlain(g) {
    var s = SB.Content.strings && SB.Content.strings.genre && SB.Content.strings.genre[g];
    return (s && (s.plain || s.name)) || g || '';
  }
  function slotsFor(state, b, reqId) {
    var q = reqId && state.requests ? state.requests[reqId] : null;
    return { band: b.name || '', home: (b.place && b.place.name) || (SB.Content.strings && SB.Content.strings.away) || 'their town',
             genrePlain: genrePlain(b.genre), says: q && typeof q.statedDraw === 'number' ? q.statedDraw : 'they say' };
  }

  /* the walkthrough's cast is never bad news */
  function castIds(state) {
    var c = null;
    try { c = SB.Tutorial && SB.Tutorial.cast ? SB.Tutorial.cast(state) : null; } catch (e) { c = null; }
    return c ? [c.touring, c.closer, c.kids].filter(Boolean) : [];
  }

  function requestsOf(state, bandId) {
    return Object.keys(state.requests || {}).map(function (id) { return state.requests[id]; })
      .filter(function (q) { return q && q.bandId === bandId; })
      .sort(function (a, c) { return (a.day || 0) - (c.day || 0) || (a.id < c.id ? -1 : 1); });
  }
  /* the band's latest open request, else its latest one */
  function requestFor(state, bandId) {
    var list = requestsOf(state, bandId), i;
    for (i = list.length - 1; i >= 0; i--) if (OPEN_REQ[list[i].status] || list[i].status === 'ACCEPTED') return list[i].id;
    return list.length ? list[list.length - 1].id : null;
  }

  /* Known: your own band, a band you have already put on a show (or that played here for you), a band in the stack
   * since week 0 (the handover, and the walkthrough's two locals added that week), every local band in a save with no
   * stack, and a band
   * marked known (an old save's band already being dealt with, or the walkthrough). */
  function knownNow(state, b) {
    var st = state.player && state.player.stack;
    if (b.isPlayer || b.playerBand) return true;
    if ((b.shows || []).length || (b.visits || []).length) return true;
    if (b.vet && b.vet.known) return true;
    if (b.local) {
      if (!st || typeof st !== 'object') return true;
      if (Object.prototype.hasOwnProperty.call(st, b.id) && st[b.id] === 0) return true;
    }
    return false;
  }

  /* how the band reached you, for the share of bad news (C.VETTING.BAD) */
  function arrival(state, b) {
    var list = requestsOf(state, b.id), k = list.length ? list[0].kind : null;
    if (k === 'REFERRAL') return 'REFERRAL';
    if (b.local || k === 'LOCAL_ASK') return 'LOCAL';
    if (k === 'COLD') return 'COLD';
    return 'OTHER';
  }

  function rollBad(state, b, known) {
    if (!b.hid) b.hid = {};
    if (b.hid.bad !== undefined) return;
    if (known || castIds(state).indexOf(b.id) >= 0) { b.hid.bad = null; return; }
    var p = V.BAD[arrival(state, b)] || V.BAD.OTHER || 0, kinds = Object.keys(V.KINDS), total = 0, x, i, kind = kinds[0];
    if (!(u01(state, 'bad', b.id) < p)) { b.hid.bad = null; return; }
    kinds.forEach(function (k) { total += V.KINDS[k]; });
    x = u01(state, 'kind', b.id) * total;
    for (i = 0; i < kinds.length; i++) { x -= V.KINDS[kinds[i]]; if (x < 0) { kind = kinds[i]; break; } }
    b.hid.bad = { kind: kind, via: u01(state, 'via', b.id) < 0.5 ? 'PAGE' : 'AROUND' };
  }

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */

  function ensure(state, bandId) {
    var b = bandOf(state, bandId, 'Vet.ensure'), v, known;
    if (!b.vet || typeof b.vet !== 'object') {
      /* an old save: a band already answered or in talks is treated as known (it was dealt with before vetting was mandatory) */
      var dealt = requestsOf(state, bandId).some(function (q) { return q.status === 'REPLIED' || q.status === 'NEGOTIATING' || q.status === 'ACCEPTED'; });
      b.vet = { LISTEN: null, PAGE: null, AROUND: null, aroundDue: null, aroundBack: null, aroundReq: null,
                result: null, flag: null, known: !!dealt, anyway: null, warned: null };
    }
    v = b.vet;
    CHECKS.forEach(function (c) { if (v[c] === undefined) v[c] = null; });
    ['aroundDue', 'aroundBack', 'aroundReq', 'result', 'flag', 'anyway', 'warned'].forEach(function (k) { if (v[k] === undefined) v[k] = null; });
    if (typeof v.known !== 'boolean') v.known = !!v.known;
    known = knownNow(state, b);
    rollBad(state, b, known);
    return v;
  }

  /* bad news turns up on the check that finds it */
  function reveal(state, b, check, reqId) {
    var v = b.vet, bad = b.hid && b.hid.bad;
    if (!bad || bad.via !== check || v.flag) return null;
    v.flag = { kind: bad.kind, text: line(state, 'vet.flags.' + bad.kind, slotsFor(state, b, reqId)) };
    return v.flag;
  }
  function settle(state, b) {
    var v = b.vet;
    if (v.LISTEN != null && v.PAGE != null && v.AROUND != null && v.aroundDue == null) {
      /* the full vet always finds it */
      if (b.hid && b.hid.bad && !v.flag) { v.flag = { kind: b.hid.bad.kind, text: line(state, 'vet.flags.' + b.hid.bad.kind, slotsFor(state, b, v.aroundReq)) }; }
      v.result = v.flag ? 'FLAG' : 'CLEAR';
    }
  }
  /* checks the old vetting (Requests.vet, the VET_* jobs) already did count */
  function sync(state, b) {
    var v = b.vet;
    requestsOf(state, b.id).forEach(function (q) {
      Object.keys(q.vetted || {}).forEach(function (a) {
        var c = OLD_TO_NEW[a], d = q.vetted[a];
        if (!c || typeof d !== 'number' || v[c] != null) return;
        if (c === 'PAGE' && !(typeof (q.vetted.CLIP) === 'number' && typeof (q.vetted.HISTORY) === 'number') && !(typeof q.vetted.PAGE === 'number')) return;
        v[c] = d;
        if (c === 'AROUND') { v.aroundDue = null; v.aroundBack = d; }
        reveal(state, b, c, q.id);
      });
    });
    settle(state, b);
  }

  /* ------------------------------------------------------------------ */
  /* views                                                               */
  /* ------------------------------------------------------------------ */

  function status(state, bandId) {
    var b = bandOf(state, bandId, 'Vet.status'), v = ensure(state, bandId), known = knownNow(state, b);
    sync(state, b);
    var waiting = v.AROUND != null && v.aroundDue != null;
    var vetted = known || (v.LISTEN != null && v.PAGE != null && v.AROUND != null && !waiting);
    return {
      done: { LISTEN: v.LISTEN, PAGE: v.PAGE, AROUND: v.AROUND }, waiting: waiting, aroundDue: v.aroundDue,
      vetted: vetted, clear: vetted && !v.flag, flag: v.flag ? { kind: v.flag.kind, text: v.flag.text } : null,
      left: known ? [] : CHECKS.filter(function (c) { return v[c] == null; }), known: known,
      result: v.result, anyway: v.anyway, warned: v.warned, hours: V.hours
    };
  }

  function isVetted(state, bandId) {
    if (!bandId || !state.bands || !state.bands[bandId]) return true;
    return status(state, bandId).vetted;
  }

  /* any check done: a request whose band is being vetted waits C.VETTING.graceDays longer (read only, makes nothing) */
  function started(state, bandId) {
    var b = bandId && state.bands ? state.bands[bandId] : null, v = b && b.vet;
    if (!v) return false;
    return CHECKS.some(function (c) { return v[c] != null; });
  }

  function flagOf(state, bandId) {
    var b = bandId && state.bands ? state.bands[bandId] : null;
    return b && b.vet && b.vet.flag ? { kind: b.vet.flag.kind, text: b.vet.flag.text } : null;
  }

  /* how bad the found news is on Harm's 1 to 3 scale (0: nothing found) */
  function weight(state, bandId) {
    var f = flagOf(state, bandId);
    return f ? (WEIGHT[f.kind] || 2) : 0;
  }

  /* the added incident risk of a show with a flagged band on it (booked anyway): Night reads it */
  function anywayRisk(state, showOrId) {
    var show = typeof showOrId === 'string' ? (state.shows && state.shows[showOrId]) : showOrId, n = 0;
    if (!show || !show.bill) return 0;
    (show.bill.slots || []).forEach(function (s) { if (flagOf(state, s.bandId)) n += (V.anyway && V.anyway.incident) || 0; });
    return n;
  }

  /* ------------------------------------------------------------------ */
  /* the checks                                                          */
  /* ------------------------------------------------------------------ */

  function can(state, bandId, check) {
    var b = bandOf(state, bandId, 'Vet.can'), v, r, sl = { band: b.name || '' };
    if (over(state)) return no(state, 'OVER');
    if (CHECKS.indexOf(check) < 0) return no(state, 'INVALID');
    v = ensure(state, bandId);
    sync(state, b);
    if (knownNow(state, b)) return no(state, 'ALREADY', 'vet.refuse.KNOWN', sl);
    if (v[check] != null) return no(state, 'ALREADY', check === 'AROUND' && v.aroundDue != null ? 'vet.refuse.WAITING' : 'vet.refuse.DONE', sl);
    if (SB.Week && SB.Week.fits) { r = SB.Week.fits(state, V.hours); if (r && r.ok === false) return r; }
    return U.yes({ hours: V.hours });
  }

  /* the notebook narrowing of an old vetting action for a band with no request */
  function narrowBand(state, bandId, action) {
    var cfg = C.VET[action] || {};
    if (!SB.Notebook || !SB.Notebook.narrow) return;
    Object.keys(VET_KEYS).forEach(function (f) {
      if (typeof cfg[f] !== 'number') return;
      try { SB.Notebook.narrow(state, VET_KEYS[f](bandId), cfg[f], 'VET'); } catch (e) { /* no range for this band */ }
    });
  }
  function narrow(state, bandId, check, reqId) {
    var out = [];
    OLD[check].forEach(function (a) {
      if (reqId && state.requests && state.requests[reqId] && SB.Requests && SB.Requests.vet) {
        out = out.concat(SB.Requests.vet(state, reqId, a) || []);
      } else narrowBand(state, bandId, a);
    });
    return out;
  }

  function cleanText(state, b, check, reqId) {
    var h = b.hid || {}, sl = slotsFor(state, b, reqId), parts = [line(state, 'vet.result.' + check, sl)];
    if (check === 'PAGE' && (h.oversell || 1) >= DRAWS_LESS_AT) parts.push(line(state, 'vet.truth.DRAWS_LESS', sl));
    if (check === 'AROUND') {
      if (typeof h.rel === 'number' && h.rel < SLOW_UNDER) parts.push(line(state, 'vet.truth.SLOW', sl));
      if ((h.knownHere || 1) > 1) parts.push(line(state, 'vet.truth.KNOWN_HERE', sl));
    }
    return parts.filter(Boolean).join(' ');
  }

  /* run(state, bandId, check, { requestId }) -> Result { records, text, flag, status }: spends the hours tonight */
  function run(state, bandId, check, opts) {
    var c = can(state, bandId, check), b, v, spent, records = [], reqId, text, f;
    if (!c.ok) return c;
    opts = opts || {};
    b = bandOf(state, bandId, 'Vet.run'); v = b.vet;
    if (SB.Week && SB.Week.spend) {
      spent = SB.Week.spend(state, V.hours);
      if (spent && spent.ok === false) return spent;
    }
    reqId = opts.requestId && state.requests && state.requests[opts.requestId] ? opts.requestId : requestFor(state, bandId);
    v[check] = today(state);
    if (check === 'AROUND') {
      v.aroundDue = today(state) + (V.aroundDays || 1);
      v.aroundReq = reqId || null;
      text = line(state, 'vet.around.sent', slotsFor(state, b, reqId));
    } else {
      records = records.concat(narrow(state, bandId, check, reqId));
      f = reveal(state, b, check, reqId);
      text = f ? [line(state, 'vet.found', slotsFor(state, b, reqId)), f.text].filter(Boolean).join(' ') : cleanText(state, b, check, reqId);
    }
    settle(state, b);
    if (!v.said) v.said = {};
    v.said[check] = text;   // what the check found, for the phone to show under its row
    records.push(rec(state, text, bandId, { requestId: reqId || null }));
    records = log(state, records);
    return U.yes({ records: records, text: text, flag: v.flag ? { kind: v.flag.kind, text: v.flag.text } : null, status: status(state, bandId) });
  }

  /* the morning: ask-around answers come back as messages (called from Requests.daily) */
  function daily(state, day) {
    var records = [], d = typeof day === 'number' ? day : today(state);
    Object.keys(state.bands || {}).sort().forEach(function (bid) {
      var b = state.bands[bid], v = b && b.vet, reqId, f, text, mid, name;
      if (!v || v.aroundDue == null || v.aroundDue > d) return;
      reqId = v.aroundReq && state.requests && state.requests[v.aroundReq] ? v.aroundReq : null;
      records = records.concat(narrow(state, bid, 'AROUND', reqId));
      v.aroundDue = null;
      v.aroundBack = d;
      f = reveal(state, b, 'AROUND', reqId);
      text = f ? [line(state, 'vet.found', slotsFor(state, b, reqId)), f.text].filter(Boolean).join(' ') : cleanText(state, b, 'AROUND', reqId);
      settle(state, b);
      name = line(state, 'vet.around.from', {});
      if (SB.Mail && SB.Mail.post) {
        mid = SB.Mail.post(state, { kind: 'SCENE', fromId: null, fromName: name, subject: line(state, 'vet.around.subject', slotsFor(state, b, reqId)),
                                    body: text, day: d, needs: false,
                                    refs: { requestId: reqId, showId: null, askId: null, bandId: bid, offerId: null }, keep: false });
        records.push({ t: 'MESSAGE', day: d, half: half(state), showId: null, text: '', messageId: mid, kind: 'SCENE', fromName: name, needs: false });
      }
      records.push(rec(state, text, bid, { requestId: reqId }));
    });
    return records;
  }

  /* ------------------------------------------------------------------ */
  /* bad news: telling the other bookers, the gate                        */
  /* ------------------------------------------------------------------ */

  function warn(state, bandId) {
    var b = bandOf(state, bandId, 'Vet.warn'), v = ensure(state, bandId), r, records = [], sl = { band: b.name || '' }, h = V.warn || {};
    sync(state, b);
    if (over(state)) return no(state, 'OVER');
    if (!v.flag) return no(state, 'INVALID', 'vet.refuse.NO_FLAG', sl);
    if (v.warned != null) return no(state, 'ALREADY', 'vet.refuse.WARNED', sl);
    if (SB.Week && SB.Week.spend) {
      r = SB.Week.spend(state, h.hours || V.hours);
      if (r && r.ok === false) return r;
    }
    v.warned = today(state);
    if (h.word && SB.Territory && SB.Territory.adjustWord) records.push(SB.Territory.adjustWord(state, h.word, 'WARNED'));
    if (h.name && SB.Game && SB.Game.adjustName) records.push(SB.Game.adjustName(state, h.name, 'WARNED'));
    if (SB.Harm && SB.Harm.listBand) records = records.concat(SB.Harm.listBand(state, bandId, v.flag.kind) || []);
    var text = line(state, 'vet.warned', sl);
    records.push(rec(state, text, bandId));
    records = log(state, records);
    return U.yes({ records: records, text: text });
  }

  /* gate(state, bandId, { anyway }) -> Result. Known and vetted clean bands pass; a band not yet vetted is refused
   * NOT_VETTED; a flagged band is refused CONFIRM_LIST unless the player says { anyway: true }, which is remembered. */
  function gate(state, bandId, opts) {
    var b = bandId && state.bands ? state.bands[bandId] : null, st, sl;
    if (!b) return U.yes();
    st = status(state, bandId);
    sl = { band: b.name || '' };
    if (st.known && !st.flag) return U.yes();
    if (!st.vetted) return no(state, 'NOT_VETTED', st.waiting ? 'vet.refuse.WAITING' : 'vet.refuse.NOT_VETTED', sl);
    if (st.flag) {
      if (!(opts && opts.anyway)) return no(state, 'CONFIRM_LIST', 'vet.refuse.FLAGGED', sl);
      if (b.vet.anyway == null) b.vet.anyway = today(state);
    }
    return U.yes();
  }

  /* the walkthrough (or any scripted band) marks a band known */
  function markKnown(state, bandId) {
    var v = ensure(state, bandId);
    v.known = true;
    return U.yes();
  }

  return {
    ensure: ensure, status: status, can: can, run: run, isVetted: isVetted, daily: daily, warn: warn,
    /* beyond spec 15's list */
    gate: gate, started: started, markKnown: markKnown, flagOf: flagOf, weight: weight, anywayRisk: anywayRisk,
    CHECKS: CHECKS
  };
});
