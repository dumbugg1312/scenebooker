/* Scene Booker — engine/story/rungs.js
 * SB.Rungs: the game opens up as the player plays. A new booker starts with the friend who handed the scene over (the
 * director's cast.outgoing) doing the chores nobody needs to learn on night one; each show played hands a chore back
 * and puts a few more controls in the screens. The desk itself has six things (spec 15 section 14.1): the walkthrough
 * opens them one by one (SB.Tutorial.deskOpen), and after it all six are open, so the desk's rung map is empty. Nothing here locks a rule of the game: a rung only
 * decides what is in front of the player and who does a job.
 * On only when state.settings.ladder is true (a new game started guided). Off, every function answers "everything".
 * Pure on state, no DOM, and it draws from no random stream.
 *
 * rung(state)           0..5, from player.showsPlayed (never goes down)
 * onDesk(state, id)     is this desk object out yet (ids of js/desk/scene.js: phone notebook paper tonight drawer pad tin)
 * locked(state, id)    { locked, why }: greyed on the desk until it is needed (spec 15 section 12). Ladder off: never. During
 *                       the walkthrough SB.Tutorial.deskOpen / deskWhy decide (when present); after it, the rung map does
 * isNew(state, id)      out, and the player has not opened it since
 * opened(state, id)     the player opened it
 * covers(state, type)   does the friend do this job type for the player right now (the bill lock: only once it is ready)
 * hides(state, type)    is this (optional) job kept off the player's list for now
 * shows(state, feature) does a screen draw this extra control yet (SHOWS below; unknown features: true)
 * mentor(state)         the person id who covers
 * billsWaiting(state)   the rent has not started yet (the day job has: it starts on day one)
 * cover(state, day)     the daily pass: the friend does every covered job that is due and doable -> records
 * weekly(state)         at the week's turn: starts the day job once the rung for it is reached -> records
 */
SB.module('Rungs', function (SB) {
  'use strict';
  var C = SB.Config, E = SB.Enums;

  /* shows played -> rung. 0: the first show. 1: what you learned. 2: your own bill. 3: money. 4: your week. 5: the town. */
  var AT = [0, 1, 2, 4, 5, 8];
  /* the rung each desk object comes out at (absent: always out). Empty since 2026-11-28 (spec 15 section 14.1): the
   * six things on the desk are opened by the walkthrough, and after it every one of them is open. */
  var DESK = {};
  /* the friend does these until the rung named: then they are the player's. Getting the word out is the player's from
   * the first show (user, 2026-11-21: the night clock should bite from night one): the friend only does the bill lock
   * and the running-the-night chores a first-timer would not know about. */
  var COVER = { LOCK_BILL: 2, HOUSE_RULES: 4, NEIGHBORS: 4, ADVANCE: 4, THANKS: 4,
               /* spec 15 play-through: on the first show the friend also feeds and houses the touring band,
                * which the walkthrough never shows the player; otherwise the first show is marked down for them */
               FOOD: 1, LODGING: 1 };
  /* optional extras kept off the list until the rung named */
  var HIDE = { LOCAL_AD: 4, HAND_OUT: 4 };
  /* The rent starts at rung 3 (four shows in), or at the first month end after week 8 whichever comes first: a slow
   * start does not keep the bank rising forever (fix list L.1: failure was free while the rent waited for rung 4). */
  var BILLS_AT = 3, BILLS_BY_WEEK = 8;
  /* the rung each in-screen extra comes out at (fix list 1.1, 2026-11-23). Show one keeps to what that show needs; the
   * extras arrive from show two (rung 1) on, the bookkeeping later. Absent: always drawn. */
  var SHOWS = { dealTypes: 1, flyerPickers: 1, promoOptional: 1, bandListAll: 1, crowdSegments: 1,
                trustChips: 1, security: 1, insurance: 1, houseRulesPick: 1, askSeveral: 1, notebookGrid: 2,
                stressLine: 3, promisedCosts: 3 };

  function on(state) { return !!(state && state.settings && state.settings.ladder); }
  function played(state) { return (state && state.player && state.player.showsPlayed) || 0; }
  function story(state) { return SB.Chapters.ensure(state); }

  function rung(state) {
    if (!on(state)) return AT.length - 1;
    var n = played(state), r = 0, i;
    for (i = 0; i < AT.length; i++) if (n >= AT[i]) r = i;
    return r;
  }

  function onDesk(state, id) {
    if (!on(state)) return true;
    return DESK[id] === undefined || rung(state) >= DESK[id];
  }

  var NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
  /* why a rung-held object is not open yet, in plain words: "Opens after your second show." */
  function whyRung(key) {
    var n = AT[DESK[key]] || 1;
    return 'Opens after your ' + (NTH[n - 1] || n + 'th') + ' show.';
  }

  /* greyed, not gone: every object is drawn; this says whether it opens. The walkthrough, while it is on, answers for
   * itself (true / false; undefined when it is off); anything else follows the rung map. */
  function locked(state, id) {
    var open, why;
    if (!on(state)) return { locked: false, why: '' };
    if (typeof SB.Tutorial === 'object' && SB.Tutorial && typeof SB.Tutorial.deskOpen === 'function') {
      open = SB.Tutorial.deskOpen(state, id);
      if (open === true) return { locked: false, why: '' };
      if (open === false) {
        why = typeof SB.Tutorial.deskWhy === 'function' ? SB.Tutorial.deskWhy(state, id) : '';
        return { locked: true, why: why || 'Not yet. It opens a little later.' };
      }
    }
    if (onDesk(state, id)) return { locked: false, why: '' };
    return { locked: true, why: whyRung(id) };
  }

  function isNew(state, id) {
    if (!on(state) || DESK[id] === undefined || !onDesk(state, id)) return false;
    var seen = story(state).deskSeen || {};
    return !seen[id];
  }

  function opened(state, id) {
    if (!on(state) || DESK[id] === undefined) return;
    var s = story(state);
    if (!s.deskSeen) s.deskSeen = {};
    s.deskSeen[id] = true;
  }

  function covers(state, type) {
    if (!on(state) || COVER[type] === undefined || !mentor(state)) return false;
    return rung(state) < COVER[type];
  }

  function hides(state, type) {
    return on(state) && HIDE[type] !== undefined && rung(state) < HIDE[type];
  }

  function shows(state, feature) {
    if (!on(state) || SHOWS[feature] === undefined) return true;
    return rung(state) >= SHOWS[feature];
  }

  function mentor(state) {
    var d = state && state.director, id = d && d.cast ? d.cast.outgoing : null;
    return id && state.people && state.people[id] ? id : null;
  }

  /* The rent waits for the desk to fill in; the day job does not (user, 2026-11-21: the clock bites from night one, so
   * a guided start works its shifts from day one). A save from before that still has the job put off (dayJobLater). */
  function billsWaiting(state) {
    return on(state) && !!(state.settings && state.settings.bills) && rung(state) < BILLS_AT &&
           !(state.clock && (state.clock.week || 0) >= BILLS_BY_WEEK);
  }

  /* The friend does a covered job on the first day it is doable: its window open and what it needs done. */
  function cover(state, day) {
    var out = [], by, ids, i, job, show, v;
    if (!on(state)) return out;
    by = mentor(state);
    if (!by || !state.jobs) return out;
    ids = Object.keys(state.jobs).sort();
    for (i = 0; i < ids.length; i++) {
      job = state.jobs[ids[i]];
      if (!job || (job.status !== 'TODO' && job.status !== 'PLANNED' && job.status !== 'PROMISED') || !covers(state, job.type)) continue;
      show = job.showId && state.shows ? state.shows[job.showId] : null;
      if (!show || show.status === 'CANCELLED') continue;
      v = SB.Jobs.get(state, job.id);
      if (!v || !v.window || v.window.state === 'EARLY' || v.window.state === 'MISSED' || (v.needs || []).some(function (n) { return !n.done; })) continue;
      if (job.type === 'LOCK_BILL' && !lockReady(state, show, v.window.state)) continue;
      out = out.concat(SB.Jobs.resolve(state, job.id, { day: day, half: 'DAY', by: by, covered: true }) || []);
    }
    return out;
  }

  /* The friend locks the bill the way the player set it: once three bands are on in a good order, or when the lock is
   * about to run late with what there is. Locking any sooner would shut out a band the player is still asking. */
  function lockReady(state, show, windowState) {
    var o = SB.Chapters.billOrder(state, show);
    if (o.n >= 3 && o.ok) return true;
    return o.n >= 2 && (windowState === 'CLOSING' || windowState === 'LATE');
  }

  /* Saves from before 2026-11-21 put the day job off: once the rung comes round it starts with the next week. */
  function weekly(state) {
    var P = state.player;
    if (!on(state) || !P || !P.dayJobLater || rung(state) < BILLS_AT) return [];
    P.dayJob = P.dayJobLater;
    P.dayJobLater = null;
    return [];
  }

  return { rung: rung, onDesk: onDesk, locked: locked, isNew: isNew, opened: opened, covers: covers, hides: hides, shows: shows, mentor: mentor,
           billsWaiting: billsWaiting, cover: cover, weekly: weekly,
           /* tables, for tests and the desk */
           AT: AT, DESK: DESK, COVER: COVER, HIDE: HIDE, SHOWS: SHOWS, BILLS_AT: BILLS_AT, BILLS_BY_WEEK: BILLS_BY_WEEK };
});
