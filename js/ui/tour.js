/* Scene Booker — js/ui/tour.js
 * SB.UI.tour: every screen explains itself the first time (design/spec/15-show-flow.md section 14.4). One part at a
 * time is outlined in highlighter, and a torn paper scrap in the advice corner (the bottom left of the frame, where the
 * NEXT strip sits) says what the part is and how you use it, what it costs, and why it matters for booking a real show,
 * with a hand-drawn arrow to the part. The words are SB.Content.tours (js/content/tours.js). Looks: css/flow-tour.css
 * (prefix tr-).
 *
 * The page under a tour stays live (round 4, Q3 and G5): there is no wash and nothing swallows a press. A press on the
 * part the card is about counts as reading that card: the press reaches the control and the tour moves to its next card
 * (or ends, seen) at once; the next card shows only when its own part is on screen, so the explainer for what the player
 * just did comes with the result. A press anywhere else goes through and leaves the card up; the tour keeps up with the
 * screen: a card whose part has gone (or is under something laid over the screen) is passed over, and when the player
 * leaves the tour's own screen the cards left are passed over together, so no card lingers over another screen (the desk's
 * parts are the frame's, which is everywhere). A tour still up when a cutscene or the show night takes the screen is put
 * away and comes back later with the cards the player had not gone past. The card is docked,
 * never placed on the part: bottom left by default, bottom right above the cash envelope when the left corner would
 * cover the part, and whichever covers less when both would. It never passes the middle of the stage. It also keeps off the
 * page's buttons (a spot on the line above the cash envelope when both corners would cover one), its body lets a press through
 * to what is under it (only its buttons take one), and a part that is most of the window is not ringed (round 4 recheck R1).
 *
 * No screen calls in: the tour watches which screen and which part of it is up (SB.UI.route() and what is in the DOM)
 * on a light timer, the way js/ui/frame.js keeps up, and starts a tour the first time one is due.
 *
 *   maybe()          start the tour that is due now, if one is (the timer calls it; safe to call any time)
 *   run(id, opts)    play a tour now. opts.force plays it again even if it was seen; opts.onEnd(skipped) after.
 *                    -> true when it started (false when none of its steps is on screen)
 *   active()         true while a tour runs (the walkthrough's tape waits on it)
 *   seen(id)         whether every step of the tour is seen (state.story.tours[id], see "seen state" below)
 *   off()            true while every tour is turned off (state.story.noTours)
 *   setOff(bool)     turn every tour off or back on (the PAUSE switch and HOW THINGS WORK use it)
 *   list()           [{ id, name, where, seen }] in the order of HOW THINGS WORK (js/ui/screens/settings.js)
 *   play(id)         from HOW THINGS WORK: go to that screen when it can and play the tour; when it can't be reached
 *                    now, it is marked unseen so it plays by itself the next time it is on screen
 *   stop()           end the running tour without marking it seen
 *   util             the parts that run without a DOM: due(env, seen), dueAll(env, seen), place(target, w, h, area, gap)
 *                    -> { x, y, side: 'left' | 'right', w, h, over },
 *                    steps(id), chain(id), stepFlags(value, n), pending(value, id, onScreen), mark(value, id, idxs, day),
 *                    forget() (tests: drop this session's memory of the tours it started; the save is not touched)
 *
 * A tour is at most three cards (C.TOURS.maxCards). A step is { sel (a selector, or a list tried in order), title, body, cost,
 * why }. A tour starts when one of its steps has its part on screen, plays the steps whose parts are up, and then the WHOLE
 * tour is seen: a seen tour never comes by itself again (a step that was off screen is dropped, not kept back to start the
 * tour again later: that read as the same tour firing two and three times). A tour that is stopped before the player ends
 * it (a cutscene, the show night, a new game) is not seen; the cards the player had gone past stay read (round 4). Every card has one SKIP (user 2026-12-01: "you dont need the skip the tour and no more tours buttons"). Turning every
 * tour off (state.story.noTours = true: no tour plays by itself again; PLAY IT in HOW THINGS WORK still works) is in the PAUSE
 * menu and HOW THINGS WORK, beside TURN TOURS BACK ON; noMore() stays for them.
 * Keys: Escape skips from anywhere. Enter and the arrows drive the tour only while the keyboard is inside the card;
 * otherwise they belong to the page. The card is a note, not a dialog: it does not take the keyboard when it comes up,
 * and its words are announced politely (aria-live).
 * Seen state in state.story.tours[id] (through SB.UI.act): true or a day number means every step is seen; { steps: { 0: true } }
 * (an older save) means those steps. The six desk things (thing-*) also read the old chained id 'things' as theirs. Opening
 * the screen of a thing (the phone, the to-do sheet, the craft mat, the folder, the notebook) marks that thing's desk intro
 * seen, so the same words are not said twice.
 * Nothing comes up in front of the night (the door and the settle), the ratings, or the feed that follows a show (route
 * 'feed'): their one card (aftershow) plays on the desk once a show has been played. The overnight sheet and the walkthrough's
 * card hold a tour back too. The desk things play one for each visit to the desk, and only once their part is open (not .is-locked).
 * A small "?" (data-tut tour-again) sits on the open close-up's corner and on the to-do sheet, and plays the tour of
 * what is in front of the player again.
 * Safe in Node: with no document nothing is built and no timer runs.
 */
(function (SB) {
  'use strict';

  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var W = typeof window !== 'undefined' ? window : null;

  var TICK_MS = 350, SETTLE_MS = 700, MISS_TICKS = 4, PLAY_WAIT_MS = 3200;
  /* the advice corner, in stage units. These mirror css/frame.css (--fr-in, --fr-v, .fr-cash) and are named here so they
   * can move to config: the card stands on the frame's bottom line, DOCK_IN from the side; its other dock is the bottom
   * right, CASH_GAP above the cash envelope (CASH_H tall); it never passes DOCK_TOP, the middle of the stage. */
  var STAGE_W = 1600, STAGE_H = 1000;
  var DOCK_IN = 20, DOCK_V = 12, CASH_H = 147, CASH_GAP = 22, DOCK_TOP = 500;     // move to config
  var SMALL_TOP = 140;   // a phone held sideways: the card may grow up to here, under the top band and the mixtape

  /* which tour is due, most specific first: a sheet on top of a screen wins over the screen under it */
  var DATES_ON = ['[data-tut="nb-tab"][data-tut-ref="dates"][aria-selected="true"]', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-current="page"]',
                  '[data-tut="nb-tab"][data-tut-ref="dates"][aria-current="true"]', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-pressed="true"]',
                  '[data-tut="nb-tab"][data-tut-ref="dates"].is-on'].join(', ');
  var RULES = [
    ['todo',    function (e) { return e.has('[data-tut="todo-job"], [data-tut="todo-activity"]'); }],
    /* after a show, on the desk: the one card for the door, the settle and the ratings (never on those screens) */
    ['aftershow', function (e) { return e.route === 'desk' && !!e.deskReady && !!e.played && e.deskSlot !== false && !e.has('.ev-card'); }],
    /* the feed that follows a show is not interrupted: its route is 'feed' and it carries the DONE button */
    ['feed',    function (e) { return e.route !== 'feed' && e.has('[data-tut="feed-post"]') && !e.has('[data-tut="feed-done"]'); }],
    ['thread',  function (e) { return e.route === 'inbox' && e.has('[data-tut="vet-LISTEN"], [data-tut="find-room"], [data-tut="vet"]'); }],
    ['rooms',   function (e) { return e.has('[data-tut="room-row"]'); }],
    ['phone',   function (e) { return e.route === 'inbox' && e.has('.ph-convs, .ph-empty'); }],
    ['dates',   function (e) { return e.has(DATES_ON); }],
    ['show',    function (e) { return (e.route === 'show' || e.route === 'shows') && e.has('.fs-stages, [data-tut="next-go"]') && !e.has(DATES_ON); }],
    ['mat',     function (e) { return e.route === 'flyerdesk' && e.has('[data-tut="checklist"]'); }],
    ['folder',  function (e) { return e.route === 'files'; }],
    ['desk',    function (e) { return e.route === 'desk' && !!e.deskReady; }]
  ];
  /* the six desk things: one card each, the first time the thing is open, one for each visit to the desk (e.deskSlot) */
  var THINGS = [['thing-phone', 'phone'], ['thing-notebook', 'notebook'], ['thing-mat', 'paper'], ['thing-todo', 'tonight'], ['thing-board', 'wall'], ['thing-folder', 'drawer']];
  /* the to-do sheet and the folder teach themselves when opened (the todo and folder tours), so their desk card would say the
   * same thing first: it does not come up by itself (PLAY IT in HOW THINGS WORK still plays it) */
  var SCREEN_TEACHES = { 'thing-todo': 1, 'thing-folder': 1 };
  THINGS.forEach(function (t) {
    RULES.push([t[0], function (e) {
      return !SCREEN_TEACHES[t[0]] && e.route === 'desk' && !!e.deskReady && e.deskSlot !== false && !e.has('.ev-card') && e.has('.dk-hit[data-obj="' + t[1] + '"]:not(.is-locked)');
    }]);
  });
  /* the screen a thing on the desk opens: opening it teaches it, so its one-card intro on the desk is not shown on top of that */
  var THING_OF = { phone: 'thing-phone', thread: 'thing-phone', rooms: 'thing-phone', feed: 'thing-phone', show: 'thing-notebook', dates: 'thing-notebook',
                   mat: 'thing-mat', todo: 'thing-todo', folder: 'thing-folder' };
  /* the screens nothing comes up on by itself: the night (the door and the settle) and the ratings */
  var QUIET = { night: 1, ratings: 1, feed: 1 };
  var LEGACY = { 'thing-phone': 'things', 'thing-notebook': 'things', 'thing-mat': 'things', 'thing-todo': 'things', 'thing-board': 'things', 'thing-folder': 'things' };   // the old chained tour
  var MAX_CARDS = 3;                                                              // move to config: C.TOURS.maxCards (read first)
  var NO_AGAIN = { desk: 1, aftershow: 1, 'thing-phone': 1, 'thing-notebook': 1, 'thing-mat': 1, 'thing-todo': 1, 'thing-board': 1, 'thing-folder': 1 };                       // full screens and the bare desk: no close-up to put a "?" on

  /* ---------------- the words ---------------- */

  function T() { return (SB.Content && SB.Content.tours) || {}; }
  function U(k, ctx) {
    var u = T().ui || {}, s = u[k] === undefined ? '' : String(u[k]);
    return ctx ? s.replace(/\{(\w+)\}/g, function (m, n) { return ctx[n] !== undefined && ctx[n] !== null ? String(ctx[n]) : m; }) : s;
  }
  function def(id) { var l = T().list || {}; return id && Object.prototype.hasOwnProperty.call(l, id) ? l[id] : null; }
  function order() { return (T().order || []).filter(function (id) { return !!def(id); }); }
  /* a tour and the tours that carry straight on after it (the desk's frame, then its six things) */
  function chain(id) {
    var out = [], seen = {}, d;
    while (id && !seen[id] && (d = def(id))) { seen[id] = 1; out.push(id); id = d.then || null; }
    return out;
  }
  function sels(step) { return Array.isArray(step && step.sel) ? step.sel.filter(Boolean) : (step && step.sel ? [step.sel] : []); }
  function maxCards() { var n = SB.C && SB.C.TOURS && SB.C.TOURS.maxCards; return typeof n === 'number' && n >= 1 ? Math.floor(n) : MAX_CARDS; }
  /* the steps of a tour in order, each with its place in the tour (i): at most maxCards of them */
  function steps(id) {
    var out = [];
    chain(id).forEach(function (t) { (def(t).steps || []).slice(0, capOf(t)).forEach(function (s, i) { out.push({ tour: t, step: s, i: i }); }); });
    return out;
  }
  function afters(id) { var d = def(id), a = d && d.after; return Array.isArray(a) ? a.filter(Boolean) : (a ? [a] : []); }

  /* ---------------- seen state, per step ---------------- */

  /* a tour's saved value -> one flag for each of its n steps. true or a day number (an old save) is every step seen;
   * an object is { steps: { 0: true, 2: true } }; nothing is none. */
  function stepFlags(v, n) {
    var out = [], i, o;
    for (i = 0; i < n; i++) out.push(false);
    if (v === undefined || v === null || v === false) return out;
    if (typeof v === 'object') { o = v.steps || {}; for (i = 0; i < n; i++) out[i] = !!o[i]; return out; }
    for (i = 0; i < n; i++) out[i] = true;
    return out;
  }
  function valueOf(tours, id) {
    var t = tours || {};
    if (Object.prototype.hasOwnProperty.call(t, id) && t[id] !== undefined && t[id] !== null) return t[id];
    return LEGACY[id] && t[LEGACY[id]] !== undefined && t[LEGACY[id]] !== null ? t[LEGACY[id]] : undefined;
  }
  function nCards(id) { var d = def(id); return d && d.steps ? Math.min(d.steps.length, capOf(id)) : 0; }
  /* a tour may say its own most (the desk's frame has a card for each of its parts) */
  function capOf(id) { var d = def(id), n = d && d.max; return typeof n === 'number' && n >= 1 ? Math.floor(n) : maxCards(); }
  /* pending(value, id, onScreen) -> the indexes of the steps not seen yet whose part onScreen(step) says is up now */
  function pending(v, id, onScreen) {
    var n = nCards(id), f = stepFlags(v, n), d = def(id), out = [], i;
    for (i = 0; i < n; i++) if (!f[i] && (!onScreen || onScreen(d.steps[i], i))) out.push(i);
    return out;
  }
  /* mark(value, id, idxs, day) -> the value to save once those steps are seen: the day when every step is, else the object */
  function mark(v, id, idxs, day) {
    var n = nCards(id), f = stepFlags(v, n), steps = {}, i, all = true;
    (idxs || []).forEach(function (k) { if (k >= 0 && k < n) f[k] = true; });
    for (i = 0; i < n; i++) { if (f[i]) steps[i] = true; else all = false; }
    return all && n ? (typeof day === 'number' ? day : 0) : { steps: steps };
  }

  /* ---------------- the parts that need no DOM ---------------- */

  /* due(env, seen) -> the id of the first tour whose screen is up and that seen(id) says is not seen yet, or null.
   * env: { route, has(selector) -> bool, deskReady, noTours (true: nothing is due), deskSlot (false: this visit to the desk has had its card) }.
   * dueAll(env, seen) is every one that is due, in order. A tour with an `after` list is due only once one of them is on screen. */
  function dueAll(env, seenFn) {
    var i, id, out = [], aft;
    if (!env || env.noTours) return out;
    for (i = 0; i < RULES.length; i++) {
      id = RULES[i][0];
      if (!def(id)) continue;
      if (seenFn && seenFn(id)) continue;
      try {
        aft = afters(id);
        if (aft.length && !aft.some(function (a) { return env.has(a); })) continue;       // its moment has not come
        if (RULES[i][1](env)) out.push(id);
      } catch (e) { /* a screen half drawn: not yet */ }
    }
    return out;
  }
  function due(env, seenFn) { return dueAll(env, seenFn)[0] || null; }

  /* place(target, w, h, area, gap) -> { x, y, side, w, h, over }: where the card docks. It stands in the advice corner,
   * the bottom left of area ({ l, r, b, t }: the left and right edges, the bottom line, and the line the card may not pass,
   * the middle of the stage) and grows upward: h is the height it wants, cut to what the dock holds. When it would cover
   * the part it is about (target { l, t, r, b }, with gap around it; null: no part) it docks at the bottom right (side
   * 'right'). area.rb is that dock's own bottom line (above the cash envelope; area.b when left out), and area.rw / area.rh
   * the card's size there when it differs. When both corners cover the part, the one that covers less (the left on a tie).
   * over is the covered area at the dock it picked. Pure: no DOM. */
  function place(t, w, h, area, gap) {
    var g = gap || 0, L, R, p, avoid = Array.isArray(area.avoid) ? area.avoid : [], best, x, c;
    function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
    /* a card of one side's size standing on bottom line bl with its left edge at x0 (kept inside the area) */
    function cand(side, x0, bl) {
      var right = side === 'right', cw = right ? num(area.rw, w) : w, want = right ? num(area.rh, h) : h,
          top = Math.min(num(area.t, -Infinity), bl), ch = Math.max(0, Math.min(want, bl - top)),
          cx = Math.min(x0, area.r - cw), y = bl - ch, ox = 0, oy = 0, hits = 0;
      if (cx < area.l) cx = area.l;
      if (t) {
        ox = Math.max(0, Math.min(cx + cw, t.r + g) - Math.max(cx, t.l - g));
        oy = Math.max(0, Math.min(y + ch, t.b + g) - Math.max(y, t.t - g));
      }
      avoid.forEach(function (c) { if (c && cx < c.r + g && cx + cw > c.l - g && y < c.b + g && y + ch > c.t - g) hits++; });
      return { x: cx, y: y, side: side, w: cw, h: ch, over: ox * oy, hits: hits, b: bl };
    }
    function dock(side) {
      var right = side === 'right', cw = right ? num(area.rw, w) : w;
      return cand(side, right ? area.r - cw : area.l, right ? num(area.rb, area.b) : area.b);
    }
    L = dock('left'); R = dock('right');
    p = L.over <= 0.5 && !L.hits ? L : (R.over <= 0.5 && !R.hits ? R : null);
    if (!p) {
      /* neither corner is clear: the one that covers less of the part (the left on a tie), and fewer controls */
      p = (R.over < L.over - 0.5 && R.hits <= L.hits) || R.hits < L.hits ? R : L;
      if (avoid.length && (p.hits || p.over > 0.5)) {
        /* controls are on the page and the corners cover the part or one of them: slide along the line above the cash envelope
           (never the bottom band, where the night clock is) to a spot with no control under it and the least of the part */
        best = null;
        ['left', 'right'].forEach(function (side) {
          for (x = area.l; x <= area.r; x += 20) {
            c = cand(side, x, num(area.rb, area.b));
            if (!c.hits && (!best || c.over < best.over - 0.5)) best = c;
          }
        });
        if (best && (p.hits || best.over < p.over - 0.5)) p = best;
      }
    }
    return { x: Math.round(p.x), y: Math.round(p.y), side: p.side, w: Math.round(p.w), h: Math.round(p.h), over: Math.round(p.over), hits: p.hits, b: Math.round(p.b) };
  }

  /* ---------------- the state ---------------- */

  var ran = {}, ranFor = null;                                    // steps started this session { id: { i: true } }: not due again before the save says so
  var lastRoute = null, deskUsed = false;                         // the visit to the desk: one thing's card for each visit
  function game() { try { return SB.UI.game ? SB.UI.game() : null; } catch (e) { return null; } }
  /* the steps started in this game; a new game or a loaded save (a new state object) starts with none */
  function R() { var g = game(); if (g !== ranFor) { ran = {}; ranFor = g; lastRoute = null; deskUsed = false; } return ran; }
  function toursOf(s) { return s && s.story && s.story.tours; }
  /* a tour is seen when every one of its steps is (an old save's true or day reads as all of them) */
  function seenIn(s, id) {
    var v = valueOf(toursOf(s), id), n = nCards(id);
    if (v === undefined || v === null || v === false) return false;
    if (!n) return typeof v !== 'object' || !!(v.steps && Object.keys(v.steps).length);
    return stepFlags(v, n).every(Boolean);
  }
  function seen(id) { return seenIn(game(), id); }
  /* the flags of a tour's steps, the save's and this session's together */
  function flagsNow(id) {
    var f = stepFlags(valueOf(toursOf(game()), id), nCards(id)), r = R()[id] || {};
    return f.map(function (x, i) { return x || !!r[i]; });
  }
  function seenNow(id) { var f = flagsNow(id); return f.length ? f.every(Boolean) : seen(id); }
  /* write the steps of a tour as seen (idxs), or the whole tour as unseen (idxs === false) */
  function write(id, idxs) {
    if (!SB.UI.act || !game()) return;
    SB.UI.act(function (s) {
      var st = s.story || (s.story = {}), t = st.tours || (st.tours = {}), d = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0;
      if (idxs === false) { if (LEGACY[id]) t[id] = { steps: {} }; else delete t[id]; }
      else t[id] = mark(valueOf(t, id), id, idxs, d);
      return { ok: true };
    });
  }
  function allIdx(id) { var out = [], i; for (i = 0; i < nCards(id); i++) out.push(i); return out; }

  /* every tour is off: state.story.noTours (an old save has none: false) */
  function off() { var g = game(); return !!(g && g.story && g.story.noTours); }
  function setOff(v) {
    if (!SB.UI.act || !game()) return false;
    SB.UI.act(function (s) { (s.story || (s.story = {})).noTours = !!v; return { ok: true }; });
    if (v && cur) stop();
    return true;
  }

  function list() {
    return order().map(function (id) { var d = def(id); return { id: id, name: d.name || id, where: d.where || '', seen: seen(id) }; });
  }

  /* ---------------- the DOM ---------------- */

  function h(tag, a, kids) { return SB.UI.h(tag, a, kids); }
  function unit() { try { return (SB.UI.unit && SB.UI.unit()) || 1; } catch (e) { return 1; } }
  function vw() { return (W && SB.viewport.w()) || (D && D.documentElement && D.documentElement.clientWidth) || 1280; }
  function vh() { return (W && SB.viewport.h()) || (D && D.documentElement && D.documentElement.clientHeight) || 800; }
  function route() { try { return (SB.UI.route && SB.UI.route()) || ''; } catch (e) { return ''; } }
  function cutscene() { try { return !!(SB.Cutscene && SB.Cutscene.playing && SB.Cutscene.playing()); } catch (e) { return false; } }

  /* not a part of the page to point at: the tour's own nodes, anything hidden, and a close-up or card that is on its way
   * out (SB.Finish keeps the old one in .pz-ghost while it peels off: a tour for a screen that has just been put down must
   * not start on its ghost) */
  function away(el) { return !!(el.closest && (el.closest('.tr') || el.closest('[hidden]') || el.closest('.pz-ghost') || el.closest('.is-leaving'))); }
  function shown(el) {
    var r, cs;
    if (!el || !el.getBoundingClientRect || el.isConnected === false) return false;
    if (away(el) || (el.closest && el.closest('[inert]'))) return false;
    r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    if (r.right < 0 || r.bottom < 0 || r.left > vw() || r.top > vh()) return false;
    try { cs = W.getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) return false; } catch (e) { /* fine */ }
    return true;
  }
  /* the element a step lights: the first selector of its list that has something on screen (it may be scrolled to) */
  function findOne(sel, loose) {
    var all, i, el;
    try { all = D.querySelectorAll(sel); } catch (e) { return null; }
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (shown(el)) return el;
      if (loose && el.isConnected !== false && !away(el) && el.getClientRects && el.getClientRects().length) return el;
    }
    return null;
  }
  function find(step, loose) {
    var l = sels(step), i, el;
    for (i = 0; i < l.length; i++) { el = findOne(l[i], false); if (el) return el; }
    if (loose) for (i = 0; i < l.length; i++) { el = findOne(l[i], true); if (el) return el; }
    return null;
  }
  function has(sel) { return !!findOne(sel, false); }

  /* what is laid over the screen: a card (the to-do sheet too when `all`), the walkthrough's big card, the overnight slip */
  function laidOver(all) {
    var out = [], cards = D.querySelectorAll('.sb-scrim:not(.is-leaving)'), more = D.querySelectorAll('.sy-card, .on-slip'), i;
    for (i = 0; i < cards.length; i++) if (all || !cards[i].querySelector('.ev-card')) out.push(cards[i]);
    for (i = 0; i < more.length; i++) if (shown(more[i])) out.push(more[i]);
    return out;
  }
  /* something else is on top of the screen (the to-do sheet is a screen of its own, with its own tour): no tour starts */
  function blocked() { return laidOver(false).length > 0 || has('.sb-popover'); }
  /* A part under something laid over the screen, and not a part of that thing itself, can't be pointed at. With no wash
   * the player presses on while a card is up, so a sheet may come up over the part after its tour began. */
  function covered(el) {
    var over = laidOver(true), i;
    for (i = 0; i < over.length; i++) if (!(over[i].contains && over[i].contains(el))) return true;
    return false;
  }
  /* the PAUSE menu is up (js/ui/pause.js): the game is stopped, so the tour only waits out of sight */
  function paused() { try { return !!D.querySelector('.sb-scrim:not(.is-leaving) .pm'); } catch (e) { return false; } }
  /* the part a step lights, when it is there and nothing is laid over it */
  function part(step, loose) { var el = find(step, loose); return el && !covered(el) ? el : null; }
  /* the desk's frame tour comes first, ahead of the walkthrough's clock lesson and the phone (user 2026-12-01: "it shouldnt
   * show the phone first, just the ui then the phone"); its clock cards teach what the clock lesson did, so ending it ends
   * that lesson too (deskDone) */
  function deskReady() { return true; }
  function deskDone(c) {
    var s = game();
    if (!c || c.id !== 'desk' || !s || !SB.Tutorial || !SB.Tutorial.current || !SB.UI.act) return;
    try {
      SB.UI.act(function (st) {
        var cur = SB.Tutorial.current(st), n = 0;
        while (cur && cur.step === 'TIME' && n++ < 4) { SB.Tutorial.notify(st, 'TIME', null); cur = SB.Tutorial.current(st); }
        return { ok: true };
      });
    } catch (e) { if (SB.log) SB.log('warn', 'SB.UI.tour', String(e && e.message)); }
  }
  /* what is on screen; the walkthrough is only asked about on the desk */
  function env(s) {
    var r = route();
    R();
    /* a new visit to the desk (it was somewhere else a moment ago) gets its one card for a thing again */
    if (r !== lastRoute) { if (r === 'desk') deskUsed = false; lastRoute = r; }
    return { route: r, has: has, deskReady: r === 'desk' ? deskReady(s) : false, deskSlot: !deskUsed, noTours: !!(s && s.story && s.story.noTours),
             played: !!(s && s.player && s.player.showsPlayed > 0) };
  }

  /* ---------------- running a tour ---------------- */

  var cur = null, keyOff = null, pressOff = null, resizeOff = null;

  function stamp(text) { return h('span', { class: 'tr-stamp', text: text }); }
  /* The tour's own nodes: the highlighter ring (.tr-hole), the arrow and the card. None of them takes a press but the card's
   * own buttons: there is no layer over the page, and the ring and the arrow let every press through (css: pointer-events). */
  function build(name) {
    var c = {};
    c.hole = h('div', { class: 'tr-hole', aria: { hidden: 'true' } });
    c.arrow = h('div', { class: 'tr-arrow', aria: { hidden: 'true' } });
    c.kick = h('p', { class: 'tr-kick', text: name });
    c.count = stamp('');
    c.title = h('h2', { class: 'tr-title', id: 'tr-title' });
    c.body = h('p', { class: 'tr-body', id: 'tr-body' });
    c.costK = h('span', { class: 'tr-k', text: U('cost') });
    c.costT = h('span', { class: 'tr-v' });
    c.cost = h('p', { class: 'tr-line tr-cost' }, [c.costK, c.costT]);
    c.whyK = h('span', { class: 'tr-k', text: U('why') });
    c.whyT = h('span', { class: 'tr-v' });
    c.why = h('p', { class: 'tr-line tr-why' }, [c.whyK, c.whyT]);
    /* the words, said politely when they change; they scroll inside the card when the corner is too low for them */
    c.text = h('div', { class: 'tr-text', aria: { live: 'polite', atomic: 'true' } }, [c.title, c.body, c.cost, c.why]);
    c.back = h('button', { type: 'button', class: 'tr-btn tr-back pz-hl', data: { tut: 'tour-back', fk: 'tour-back' }, aria: { label: U('backSay') }, text: U('back'), on: { click: function () { go(-1); } } });
    c.next = h('button', { type: 'button', class: 'tr-btn tr-next pz-hl', data: { tut: 'tour-next', fk: 'tour-next' }, text: U('next'), on: { click: function () { go(1); } } });
    c.skip = h('button', { type: 'button', class: 'tr-btn tr-skip pz-hl', data: { tut: 'tour-skip', fk: 'tour-skip' }, aria: { label: U('skipSay') }, text: U('skip'), on: { click: function () { end(true); } } });
    c.noMore = h('button', { type: 'button', class: 'tr-btn tr-nomore pz-hl', data: { tut: 'tour-nomore', fk: 'tour-nomore' }, aria: { label: U('noMoreSay') }, title: U('noMoreSay'), text: U('noMore'), on: { click: function () { noMore(); } } });
    /* a note beside the work, not a dialog: it is not modal and does not take the keyboard. A click on it gives it the
     * keyboard (tabindex -1: it is not a stop on the page's Tab round; its buttons are), and then Enter and the arrows turn it */
    c.card = h('div', { class: 'tr-card', role: 'note', tabindex: '-1', data: { side: 'left' }, aria: { labelledby: 'tr-title' } }, [
      h('span', { class: 'tr-tape tr-tape--l', aria: { hidden: 'true' } }), h('span', { class: 'tr-tape tr-tape--r', aria: { hidden: 'true' } }),
      SB.UI.ransom ? SB.UI.ransom('WALKTHROUGH') : null,
      h('div', { class: 'tr-top' }, [c.kick, c.count]),
      c.text,
      h('div', { class: 'tr-btns' }, [c.back, c.next, c.skip]),          // SKIP on the same row (user 2026-12-01)
      h('div', { class: 'tr-foot' }, [h('span', { class: 'tr-keys', text: U('keys') })])
    ]);
    c.root = h('div', { class: 'tr', role: 'region', data: { tour: '' } }, [c.hole, c.arrow, c.card]);
    return c;
  }
  function inCard(el) { return !!(cur && cur.ui && el && el.nodeType === 1 && cur.ui.card.contains(el)); }
  function soonDo(fn) { if (typeof setTimeout === 'function') setTimeout(fn, 0); else fn(); }

  /* which of the steps are on screen right now (each looked for once, scrolled to if it must be) */
  function available() { return cur.list.map(function (x) { return !!part(x.step, true); }); }
  /* the first step from `from` on whose part is up now, or -1 */
  function nextUp(from) { var i; for (i = Math.max(0, from); i < cur.list.length; i++) if (part(cur.list[i].step, true)) return i; return -1; }

  function run(id, opts) {
    var o = opts || {}, d = def(id), list, on, first, i, ui, flags;
    if (!D || !d || !SB.UI || !SB.UI.h) return false;
    if (cur) { if (!o.force) return false; stop(); }
    if (!o.force && (off() || seenNow(id))) return false;
    list = steps(id);
    /* only the steps not seen yet play on their own; PLAY IT plays them all */
    if (!o.force) { flags = flagsNow(id); list = list.filter(function (x) { return !flags[x.i]; }); }
    if (!list.length) return false;
    cur = { id: id, ids: [id], list: list, idx: -1, el: null, miss: 0, key: '', onEnd: o.onEnd || null, shown: {}, started: [], force: !!o.force,
            read: false, done: {}, prev: D.activeElement, name: d.name || id };
    on = available();
    first = -1;
    for (i = 0; i < on.length; i++) if (on[i]) { first = i; break; }
    if (first < 0) { cur = null; return false; }
    cur.total = on.filter(Boolean).length;
    on.forEach(function (x, k) { if (x) { (R()[id] || (R()[id] = {}))[list[k].i] = true; cur.started.push(list[k].i); } });
    if (!o.force && (id === 'desk' || id === 'aftershow' || LEGACY[id])) deskUsed = true;                // this visit to the desk has had its card
    ui = cur.ui = build(cur.name);
    D.body.appendChild(ui.root);
    D.body.classList.add('tr-on');
    /* the window's capture phase: Escape is the tour's ahead of every screen's keys (the close-up's Escape, the desk's number
     * keys); a press is only watched there, never stopped */
    (function (tg) {
      tg.addEventListener('keydown', onKey, true); keyOff = function () { tg.removeEventListener('keydown', onKey, true); };
      tg.addEventListener('click', onPress, true); pressOff = function () { tg.removeEventListener('click', onPress, true); };
    })(W && W.addEventListener ? W : D);
    if (W && W.addEventListener) { W.addEventListener('resize', relayout); resizeOff = function () { W.removeEventListener('resize', relayout); }; }
    show(first, 1);
    /* the walkthrough's tape and strip wait while a tour is up: tell it now, not at the next click */
    if (SB.UI.story && SB.UI.story.retape) { try { SB.UI.story.retape(); } catch (e) { /* fine */ } }
    return true;
  }

  /* the ring, the arrow and the card are put away while the part is nowhere to be seen, and brought back when it is */
  function lost(on) { if (cur && cur.ui && cur.ui.root.hidden !== !!on) cur.ui.root.hidden = !!on; }

  /* a step that went away since the tour started is passed over */
  function show(i, dir) {
    var step, el, had;
    while (i >= 0 && i < cur.list.length) {
      step = cur.list[i].step;
      el = part(step, true);
      if (el) break;
      i += dir;
    }
    if (i < 0 || i >= cur.list.length) { if (dir > 0) end(false); return; }
    had = inCard(D.activeElement);
    cur.idx = i; cur.el = el; cur.miss = 0; cur.key = ''; cur.read = false; cur.shown[cur.list[i].i] = true;
    lost(false);
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* fine */ }
    fill(step);
    layout();
    /* the keyboard is never pulled into the card. When it was already there (the player is turning the cards by key) it
     * stays where it is, and moves to NEXT only when the button it was on went grey (BACK on the first card) */
    if (had && D.activeElement && D.activeElement.disabled) { try { cur.ui.next.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
  }
  function nth() {
    var n = 0, i, on = available();
    for (i = 0; i <= cur.idx; i++) if (on[i]) n++;
    /* the count is what is on screen now: a step that went away since the tour started is not counted (it said "of 11" and showed 10) */
    var ahead = on.slice(cur.idx + 1).filter(Boolean).length;
    return { n: Math.max(1, n), of: Math.max(1, n) + ahead, last: !ahead, first: on.slice(0, cur.idx).indexOf(true) < 0 };
  }
  function fill(step) {
    var ui = cur.ui, p = nth(), td = def(cur.list[cur.idx].tour);
    ui.kick.textContent = (td && (td.part ? (def(td.part) || {}).name : td.name)) || cur.name;
    ui.count.textContent = U('count', { n: p.n, of: p.of });
    ui.title.textContent = step.title || '';
    ui.body.textContent = step.body || '';
    ui.costT.textContent = step.cost || '';
    ui.cost.hidden = !step.cost;
    ui.whyT.textContent = step.why || '';
    ui.why.hidden = !step.why;
    ui.back.disabled = p.first;
    ui.next.textContent = p.last ? U('done') : U('next');
    ui.next.setAttribute('aria-label', p.last ? U('doneSay') : U('nextSay'));
    ui.root.setAttribute('aria-label', U('label', { name: cur.name }));
    try { ui.text.scrollTop = 0; } catch (e) { /* fine */ }
    ui.card.classList.remove('is-in'); void ui.card.offsetWidth; ui.card.classList.add('is-in');
  }

  /* the two docks, inside the window: the left stands on the frame's bottom line where the NEXT strip sits, the right above
   * the cash envelope (on the bottom line too when the frame is down), and neither passes the middle of the stage */
  function area() {
    var u = unit(), w = vw(), hh = vh(), ox = (w - STAGE_W * u) / 2, oy = (hh - STAGE_H * u) / 2,
        framed = D.body.classList.contains('sb-framed'), a;
    a = { l: Math.max(8, ox + DOCK_IN * u), r: Math.min(w - 8, ox + (STAGE_W - DOCK_IN) * u),
          b: Math.min(hh - 8, oy + (STAGE_H - DOCK_V) * u), t: Math.max(8, oy + DOCK_TOP * u) };
    a.rb = framed ? Math.min(hh - 8, oy + (STAGE_H - DOCK_V - CASH_H - CASH_GAP) * u) : a.b;
    if (a.r - a.l < 200) { a.l = 8; a.r = w - 8; }
    /* a narrow window (a phone held upright): the stage is a thin strip of it, so the card gets the lower half of the window */
    if (w <= 600 || a.b - a.t < 160) { a.t = Math.max(8, Math.min(a.t, hh * 0.45)); a.rb = a.b; }
    if (a.rb - a.t < 120) a.rb = a.b;
    /* a phone held sideways (html.sb-small, 2026-11-30): its words are at the type floor, so the card stands from the window's
     * own edge (clear of a notch) and may grow up to just under the top band; the right dock sits above the envelope as
     * css/frame.css draws it there (57 tall, what is due riding above it) */
    if (D.documentElement && D.documentElement.classList.contains('sb-small')) {
      var ins = insets();
      a.l = 8 + ins.l; a.r = w - 8 - ins.r;
      a.t = Math.max(8, oy + SMALL_TOP * u);
      a.rb = framed ? Math.max(a.t + 120, hh - 100) : a.b;
    }
    return a;
  }
  /* the notch's inset at each side, measured once a layout with a throwaway box (env() is only readable through css) */
  var insAt = '', insR = null;
  function insets() {
    var d, b, r = { l: 0, r: 0 }, k = vw() + 'x' + vh();
    if (k === insAt && insR) return insR;          // once per window size: each read is a layout on a phone
    try {
      d = D.createElement('div');
      d.style.cssText = 'position:fixed;top:0;height:0;left:env(safe-area-inset-left,0px);right:env(safe-area-inset-right,0px);visibility:hidden;pointer-events:none';
      D.body.appendChild(d); b = d.getBoundingClientRect(); D.body.removeChild(d);
      r.l = Math.max(0, b.left || 0); r.r = Math.max(0, vw() - (b.right || vw()));
    } catch (e) { /* none */ }
    insAt = k; insR = r;
    return r;
  }
  /* the card's size at a dock: css gives each dock its width, the dock gives the tallest it may be */
  function sizeAt(side, cap) {
    var card = cur.ui.card;
    if (card.getAttribute('data-side') !== side) card.setAttribute('data-side', side);
    card.style.maxHeight = Math.max(80, Math.round(cap)) + 'px';
    return { w: card.offsetWidth || 360, h: card.offsetHeight || 240 };
  }
  /* the controls on the page the card must not stand on: buttons, links and fields in the middle of the stage, other than the
   * part itself (the card keeps off that anyway) and the frame's own. The desk is all hit areas and is left out, and so is the
   * bottom band, where the card is meant to stand. A press that does reach the card's body goes through to them (css), but
   * the card should not hide a button either (the PRINT IT on the craft mat sat under it). */
  function controls(part, a) {
    var out = [], all, i, r, el, u = unit(), oy = (vh() - STAGE_H * u) / 2, max = 0.25 * vw() * vh(), lim;
    if (route() === 'desk') return out;
    lim = oy + (STAGE_H - 148) * u;                                             // the bottom band starts about here (the clock, the envelope)
    try { all = D.querySelectorAll('button, [role="button"], a[href], input, select, textarea, [data-fk]'); } catch (e) { return out; }
    for (i = 0; i < all.length; i++) {
      el = all[i];
      if (el === part || (part && part.contains && part.contains(el)) || (el.contains && part && el.contains(part))) continue;
      if (el.closest && (el.closest('.tr') || el.closest('.fr'))) continue;
      if (!shown(el)) continue;
      r = el.getBoundingClientRect();
      if (r.width * r.height > max || r.bottom > lim || r.right < a.l || r.left > a.r || r.bottom < a.t) continue;
      out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    }
    return out;
  }
  function relayout() { if (cur) { cur.key = ''; layout(); } }
  function layout() {
    var ui = cur.ui, el = cur.el, r, u = unit(), pad = Math.max(4, 7 * u), t, sl, sr, p, key, a, b;
    if (!el) return;
    r = el.getBoundingClientRect();
    key = [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), vw(), vh(), cur.idx].join(',');
    if (key === cur.key) return;
    cur.key = key;
    t = { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
    ui.hole.style.left = t.l + 'px'; ui.hole.style.top = t.t + 'px';
    ui.hole.style.width = (t.r - t.l) + 'px'; ui.hole.style.height = (t.b - t.t) + 'px';
    /* a part that is most of the window is not ringed: round that much of the page the highlighter and its ink band read as a
       spotlight with the rest dark (round 4 recheck R1). The card and the arrow still point at it. */
    ui.hole.classList.toggle('is-big', (t.r - t.l) * (t.b - t.t) > 0.3 * vw() * vh());
    /* the overlay (user 2026-12-01: "the walkthrough should be an overlay that show you every ui element"): the screen goes
       dark round the part (css .tr-hole) and the card stands right beside it, big; the corner docks only when there is no
       room beside it anywhere */
    if ((p = beside(t, u))) {
      ui.card.style.left = p.x + 'px'; ui.card.style.top = p.y + 'px'; ui.card.style.bottom = 'auto';
      try { ui.text.classList.toggle('is-scroll', ui.text.scrollHeight > ui.text.clientHeight + 2); } catch (e) { /* fine */ }
      arrow(t, { l: p.x, t: p.y, r: p.x + p.w, b: p.y + p.h });
      return;
    }
    ui.card.style.top = 'auto';
    a = area();
    a.avoid = controls(el, a);
    sr = sizeAt('right', a.rb - a.t); sl = sizeAt('left', a.b - a.t);
    a.rw = sr.w; a.rh = sr.h;
    p = place(t, sl.w, sl.h, a, Math.max(8, 14 * u));
    b = typeof p.b === 'number' ? p.b : (p.side === 'right' ? a.rb : a.b);
    if (p.side === 'right') sizeAt('right', a.rb - a.t);
    /* it stands on its dock's line and grows upward from it */
    ui.card.style.left = p.x + 'px'; ui.card.style.top = 'auto'; ui.card.style.bottom = Math.round(vh() - b) + 'px';
    /* the words take the wheel only when they are cut short and have to scroll; otherwise the card lets a press through */
    try { ui.text.classList.toggle('is-scroll', ui.text.scrollHeight > ui.text.clientHeight + 2); } catch (e) { /* fine */ }
    arrow(t, { l: p.x, t: p.y, r: p.x + p.w, b: p.y + p.h });
  }

  /* the card beside the part: right of it, else left, else under, else over, kept inside the window; null when it fits
     nowhere without covering the part */
  function beside(t, u) {
    var card = cur.ui.card, W = vw(), H = vh(), gap = Math.max(14, 40 * u), pad = 10, w, h, room, x, y;
    card.setAttribute('data-side', 'beside');
    card.style.maxHeight = Math.round(H - pad * 2) + 'px';
    w = card.offsetWidth || 520; h = card.offsetHeight || 300;
    /* the middle of the screen (user 2026-12-01: "what if the walkthrough thing stayed center on screen"); only when that
       would cover the part does it slide up or down, just clear of it, still centred across */
    x = (W - w) / 2; y = (H - h) / 2;
    if (x < t.r + gap && x + w > t.l - gap && y < t.b + gap && y + h > t.t - gap) {
      room = { below: H - t.b, above: t.t };
      if (room.above >= h + gap + pad + 34 * u && room.above >= room.below) y = t.t - gap - h;
      else if (room.below >= h + gap + pad) y = t.b + gap;
      else if (room.above >= h + gap + pad + 34 * u) y = t.t - gap - h;
      else {
        /* no room over or under it: beside it, whichever side has more */
        room = { right: W - t.r, left: t.l };
        if (room.right >= w + gap + pad && room.right >= room.left) x = t.r + gap;
        else if (room.left >= w + gap + pad) x = t.l - gap - w;
        /* not quite room anywhere: still the big card, in the half away from the part, over its edge if it must be (the
           small corner dock read as "too small", user 2026-12-01) */
        else { x = (t.l + t.r) / 2 < W / 2 ? W - w - pad : pad; y = (H - h) / 2; }
      }
    }
    /* the ransom-note WALKTHROUGH sticks up above the card (css/coach.css .wt-ransom): keep it inside the window */
    x = Math.round(Math.max(pad, Math.min(W - w - pad, x))); y = Math.round(Math.max(pad + 34 * u, Math.min(H - h - pad, y)));
    return { x: x, y: y, w: w, h: h };
  }

  /* a hand-drawn arrow from the scrap's edge to the lit part's edge: a bowed marker stroke and an open head */
  function edgePoint(box, toward) {
    var cx = (box.l + box.r) / 2, cy = (box.t + box.b) / 2, dx = toward.x - cx, dy = toward.y - cy, hw = (box.r - box.l) / 2, hh = (box.b - box.t) / 2, k;
    if (!dx && !dy) return { x: cx, y: cy };
    k = Math.min(hw / Math.max(1e-6, Math.abs(dx)), hh / Math.max(1e-6, Math.abs(dy)));
    return { x: cx + dx * Math.min(1, k), y: cy + dy * Math.min(1, k) };
  }
  function arrow(t, c) {
    var tc = { x: (t.l + t.r) / 2, y: (t.t + t.b) / 2 }, cc = { x: (c.l + c.r) / 2, y: (c.t + c.b) / 2 },
        a = edgePoint(c, tc), b = edgePoint(t, cc), dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy), u = unit(),
        nx, ny, mx, my, ang, hl, p1, p2, w = vw(), hh = vh(), path, head;
    if (len < 24 * u || (c.l < t.r && c.r > t.l && c.t < t.b && c.b > t.t)) { cur.ui.arrow.innerHTML = ''; return; }
    /* stop short of both edges, bow to one side like a hand would */
    a = { x: a.x + dx / len * 6 * u, y: a.y + dy / len * 6 * u };
    b = { x: b.x - dx / len * 8 * u, y: b.y - dy / len * 8 * u };
    nx = -dy / len; ny = dx / len;
    mx = (a.x + b.x) / 2 + nx * len * 0.16; my = (a.y + b.y) / 2 + ny * len * 0.16;
    ang = Math.atan2(b.y - my, b.x - mx); hl = Math.max(10, 16 * u);
    p1 = { x: b.x - hl * Math.cos(ang - 0.5), y: b.y - hl * Math.sin(ang - 0.5) };
    p2 = { x: b.x - hl * Math.cos(ang + 0.45), y: b.y - hl * Math.sin(ang + 0.45) };
    /* drawn by hand, not by a ruler (user 2026-12-01: "the arrow pointing to elements looks too clean"): the line wobbles,
       goes over twice and not quite on top of itself, the head's two strokes overshoot the tip, and a rough filter chews
       the edges like a marker on cheap paper */
    var rnd = seeded(cur.idx * 7919 + Math.round(len)), j = Math.max(1.2, 2.6 * u);
    path = rough(a, { x: mx, y: my }, b, j, rnd, 0);
    var path2 = rough({ x: a.x + 2 * u, y: a.y - 1.5 * u }, { x: mx + 3 * u, y: my + 2 * u }, { x: b.x - 1 * u, y: b.y + 1.5 * u }, j * 1.3, rnd, 0);
    head = stroke(p1, { x: b.x + Math.cos(ang) * 3 * u, y: b.y + Math.sin(ang) * 3 * u }, j * .6, rnd) + ' ' +
           stroke({ x: b.x + Math.cos(ang) * 2 * u, y: b.y + Math.sin(ang) * 2 * u }, { x: p2.x + (p2.x - b.x) * .15, y: p2.y + (p2.y - b.y) * .15 }, j * .6, rnd);
    cur.ui.arrow.innerHTML = '<svg width="' + w + '" height="' + hh + '" viewBox="0 0 ' + w + ' ' + hh + '">' +
      '<defs><filter id="tr-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="' + (cur.idx + 3) + '"/>' +
      '<feDisplacementMap in="SourceGraphic" scale="' + f(Math.max(3, 6 * u)) + '" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
      '<g filter="url(#tr-rough)"><path class="tr-ink" d="' + path + '"/><path class="tr-ink" d="' + head + '"/>' +
      '<path class="tr-hl" d="' + path + '"/><path class="tr-hl tr-hl2" d="' + path2 + '"/><path class="tr-hl" d="' + head + '"/></g></svg>';
  }
  /* a little seeded noise, so the same card draws the same arrow every time it is laid out */
  function seeded(n) { var x = (Math.abs(Math.floor(n)) % 2147483646) + 1; return function () { x = x * 16807 % 2147483647; return (x - 1) / 2147483646; }; }
  /* the quadratic from a through m to b, walked in short steps, each pushed a little off the line */
  function rough(a, m, b, jit, rnd) {
    var n = Math.max(8, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 18)), out = [], i, t, x, y, dx, dy, l, o, drift = 0;
    for (i = 0; i <= n; i++) {
      t = i / n;
      x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * m.x + t * t * b.x;
      y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * m.y + t * t * b.y;
      dx = 2 * (1 - t) * (m.x - a.x) + 2 * t * (b.x - m.x); dy = 2 * (1 - t) * (m.y - a.y) + 2 * t * (b.y - m.y); l = Math.hypot(dx, dy) || 1;
      drift = drift * .6 + (rnd() - .5) * 2 * jit;                     // a hand drifts, it does not jump
      o = i === 0 || i === n ? drift * .3 : drift;
      out.push((i ? 'L' : 'M') + f(x - dy / l * o) + ' ' + f(y + dx / l * o));
    }
    return out.join(' ');
  }
  /* one straight stroke, a bit bent */
  function stroke(p, q, jit, rnd) {
    var mx = (p.x + q.x) / 2 + (rnd() - .5) * 2 * jit, my = (p.y + q.y) / 2 + (rnd() - .5) * 2 * jit;
    return 'M' + f(p.x) + ' ' + f(p.y) + ' Q' + f(mx) + ' ' + f(my) + ' ' + f(q.x) + ' ' + f(q.y);
  }
  function f(n) { return String(Math.round(n * 10) / 10); }

  function go(dir) {
    if (!cur) return;
    if (cur.read) { if (dir > 0) end(false); return; }
    if (dir > 0 && nth().last) { end(false); return; }
    if (dir < 0 && nth().first) return;
    if (dir > 0 && cur.list[cur.idx]) cur.done[cur.list[cur.idx].i] = true;       // gone past: this card is read
    show(cur.idx + dir, dir);
  }

  /* A press on the page while a card is up. It is only watched: nothing is stopped and nothing is prevented, so the press
   * always reaches what was pressed. A press on the part the card is about counts as reading the card; any other press
   * leaves the card up and the tour looks at the screen again. Both wait for the press to land first (the control's own
   * handler runs, the screen redraws), so the next card is chosen from what is on screen after it. */
  function onPress(e) {
    var c = cur, tg = e && e.target, onPart, idx;
    if (!c || !tg || tg.nodeType !== 1 || c.ui.root.contains(tg)) return;      // the card's own buttons do their own work
    onPart = !c.read && !!c.el && (c.el === tg || !!(c.el.contains && c.el.contains(tg)));
    idx = c.idx;
    soonDo(function () {
      if (cur !== c) return;
      try { if (onPart && c.idx === idx && !c.read) read(); else follow(true); }
      catch (er) { if (SB.log) SB.log('warn', 'SB.UI.tour', String(er && er.message)); }
    });
  }
  /* the part was pressed: this card is read. The next card whose part is up comes at once; when the later parts are not
   * up yet the card is put away and the tour waits a moment for them (follow), then ends, seen */
  function read() {
    var i;
    if (cur.list[cur.idx]) cur.done[cur.list[cur.idx].i] = true;
    if (cur.idx + 1 >= cur.list.length) { end(false); return; }
    /* the press began a cutscene or the show night: the game has the screen, so no card is put up over it (follow) */
    if (cutscene() || (!cur.force && QUIET[route()])) { follow(true); return; }
    /* the press left the tour's own screen: a later card is not shown over the new one, even if its part is still in the page */
    i = cur.force || home(cur.id, env(game())) ? nextUp(cur.idx + 1) : -1;
    if (i >= 0) { show(i, 1); return; }
    cur.read = true; cur.miss = 0; cur.el = null;
    lost(true);
  }

  /* Escape skips from anywhere. Enter and the arrows are the tour's only while the keyboard is inside the card; anywhere
   * else they belong to the page. Tab is never held: the card is not a dialog. */
  function onKey(e) {
    var k = e.key, a;
    if (!cur) return;
    if (k === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      end(true);
      return;
    }
    a = D.activeElement;
    if (!inCard(a)) return;
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      e.preventDefault(); e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      go(k === 'ArrowRight' ? 1 : -1);
    } else if ((k === 'Enter' || k === ' ') && a.localName === 'button') {
      /* on one of the card's buttons the key presses that button by itself; the page's own keys do not hear it */
      e.stopPropagation();
    } else if (k === 'Enter') {
      e.preventDefault(); e.stopPropagation();
      go(1);
    }
  }

  function teardown() {
    var c = cur, had;
    if (!c) return null;
    had = inCard(D.activeElement);
    cur = null;
    if (keyOff) { keyOff(); keyOff = null; }
    if (pressOff) { pressOff(); pressOff = null; }
    if (resizeOff) { resizeOff(); resizeOff = null; }
    if (c.ui && c.ui.root.parentNode) c.ui.root.parentNode.removeChild(c.ui.root);
    D.body.classList.remove('tr-on');
    /* the keyboard goes back where it was only when the card had it: a press on the page keeps its own focus */
    if (had && c.prev && c.prev.focus && c.prev.isConnected !== false) { try { c.prev.focus({ preventScroll: true }); } catch (e) { /* gone */ } }
    return c;
  }
  /* what a tour that ends leaves seen: the whole tour. A tour plays once. The cards whose parts were not on screen are not
     * kept back to come up later one by one (that read as the same tour starting again, round 3); PLAY IT in HOW THINGS WORK
     * plays every card again. A tour that is stopped (a cutscene, a new game) is not seen: it starts over. */
  function finish(c) {
    var idxs = allIdx(c.id), i;
    if (idxs.length) write(c.id, idxs);
    for (i = 0; i < idxs.length; i++) (R()[c.id] || (R()[c.id] = {}))[idxs[i]] = true;
    introSeen(c.id);
  }
  /* the desk's one-card intro of a thing is seen once the screen of that thing has had its tour */
  function introSeen(id) {
    var th = THING_OF[id];
    if (th && !seenNow(th)) { write(th, allIdx(th)); (R()[th] || (R()[th] = {}))[0] = true; }
  }
  function end(skipped) {
    var c = teardown();
    if (!c) return;
    finish(c);
    deskDone(c);
    if (typeof c.onEnd === 'function') { try { c.onEnd(!!skipped); } catch (e) { /* fine */ } }
    if (SB.UI.story && SB.UI.story.retape) { try { SB.UI.story.retape(); } catch (e) { /* fine */ } }
  }
  /* NO MORE TOURS: every tour off (PAUSE turns them back on), and this one counts as seen */
  function noMore() {
    var c = teardown();
    if (!c) return;
    finish(c);
    deskDone(c);
    setOff(true);
    if (typeof c.onEnd === 'function') { try { c.onEnd(true); } catch (e) { /* fine */ } }
    if (SB.UI.story && SB.UI.story.retape) { try { SB.UI.story.retape(); } catch (e) { /* fine */ } }
  }
  function stop() {
    var c = teardown();
    if (c) (c.started || []).forEach(function (i) { if (R()[c.id]) delete R()[c.id][i]; });
    return c;
  }
  /* The game took the screen (a cutscene, the show night) while a tour was up. With no wash this happens to a player who
   * presses on, so the tour is not thrown back to its first card: the cards the player went past stay read (the save's own
   * per-step form, { steps: { 0: true } }), and the tour comes back later with the cards that are left. The card that was
   * up is not counted. A tour played on purpose (PLAY IT, the "?") leaves nothing behind. */
  function interrupt() {
    var c = stop(), idxs;
    if (!c || c.force) return;
    idxs = Object.keys(c.done || {}).map(Number);
    if (!idxs.length) return;
    write(c.id, idxs);
    idxs.forEach(function (i) { (R()[c.id] || (R()[c.id] = {}))[i] = true; });
  }

  /* the tour's own screen is still the one in front (its rule holds; the desk's one-card-a-visit count is not asked):
   * the parts of the desk's tour are the frame's, which is on every screen, so only this tells that the desk was left */
  function home(id, e) {
    var i;
    for (i = 0; i < RULES.length; i++) if (RULES[i][0] === id) { try { return !!RULES[i][1](Object.assign({}, e, { deskSlot: true })); } catch (er) { return true; } }
    return true;
  }
  /* Keep up with a screen that changes under the tour: find the part again, or pass over it once it is gone or something
   * is laid over it. While the part is nowhere the ring, the arrow and the card are put away, so nothing points at a
   * place that has changed. When the player has left the tour's own screen, every card left is passed over: the tour ends,
   * seen, and the next screen's own tour can come. The timer counts the misses (MISS_TICKS of them and the card is passed
   * over); the look right after a press (soft) only looks. */
  function follow(soft) {
    var c = cur, step = c.list[c.idx] && c.list[c.idx].step, el, i, left;
    if (!game()) { stop(); return; }
    if (cutscene()) { interrupt(); return; }
    /* nothing in front of the door, the settle, the ratings or the feed that follows a show: the night took the screen, so
     * the tour is put away, like under a cutscene, and comes back the next time its own screen is up */
    if (!c.force && QUIET[route()]) { interrupt(); return; }
    if (!step) return;
    if (paused()) { lost(true); return; }
    left = !c.force && !home(c.id, env(game()));                 // the player has left the tour's own screen
    if (c.read) {                                    // its part was pressed: waiting a moment for a later card's part
      i = left ? -1 : nextUp(c.idx + 1);
      if (i >= 0) show(i, 1);
      else if (!soft && ++c.miss >= MISS_TICKS) end(false);
      return;
    }
    if (left || !c.el || c.el.isConnected === false || !shown(c.el) || covered(c.el)) {
      el = left ? null : part(step, false);
      if (el) { c.el = el; c.key = ''; }
      else {
        lost(true);
        if (!soft && ++c.miss >= MISS_TICKS) { if (left) end(false); else show(c.idx + 1, 1); }
        return;
      }
    }
    c.miss = 0;
    lost(false);
    layout();
  }

  /* ---------------- starting one when it is due ---------------- */

  /* The pay tour comes after everybody is paid, on the sheet that follows, and the night goes on to the ratings by itself
     a moment later. Waiting the settle time there let that happen before its tour ever came up: its tour starts on the
     first tick it is due. */
  var AT_ONCE = { pay: 1 };
  var waiting = null;
  /* a tour is worth starting when one of its steps that is not seen yet has its part on screen now */
  function ready(id) {
    var f = flagsNow(id), d = def(id), i;
    for (i = 0; i < f.length; i++) if (!f[i] && d.steps[i] && part(d.steps[i], false)) return true;
    return false;
  }
  function maybe(s, e) {
    var id = null, ids, i;
    if (!D || !D.body || cur) return null;
    s = s || game();
    if (!s || off() || cutscene() || blocked()) { waiting = null; return null; }
    e = e || env(s);
    if (QUIET[e.route]) { waiting = null; return null; }                        // nothing in front of the door, the settle, the ratings or the feed that follows a show
    ids = dueAll(e, seenNow);
    for (i = 0; i < ids.length && !id; i++) if (ready(ids[i])) id = ids[i];
    if (!id) { waiting = null; return null; }
    if (AT_ONCE[id]) { waiting = null; return run(id) ? id : null; }
    if (!waiting || waiting.id !== id) { waiting = { id: id, at: Date.now() }; return null; }
    if (Date.now() - waiting.at < SETTLE_MS) return null;
    waiting = null;
    return run(id) ? id : null;
  }

  /* ---------------- the "?" on the close-up ---------------- */

  function lastShown(sel) {
    var all = D.querySelectorAll(sel), i;
    for (i = all.length - 1; i >= 0; i--) if (shown(all[i])) return all[i];
    return null;
  }
  function again(s, e) {
    var id = null, host = null, olds, i, btn;
    if (s && !cutscene()) {
      id = due(e ? Object.assign({}, e, { noTours: false }) : e, null);        // the "?" stays when every tour is off: it plays one on purpose
      if (id && !NO_AGAIN[id]) host = id === 'todo' ? lastShown('.ev-card') : lastShown('.cu-obj');
    }
    olds = D.querySelectorAll('.tr-again');
    for (i = 0; i < olds.length; i++) if (olds[i].parentNode !== host) olds[i].parentNode.removeChild(olds[i]);
    if (!host) return;
    btn = host.querySelector(':scope > .tr-again');
    if (!btn) {
      btn = h('button', { type: 'button', class: 'tr-again pz-hl', data: { tut: 'tour-again', fk: 'tour-again' }, aria: { label: U('againSay') }, text: U('again'),
                          on: { mousedown: function (e) { e.stopPropagation(); },
                                click: function (e) { e.stopPropagation(); run(btn.getAttribute('data-tour'), { force: true }); } } });
      host.appendChild(btn);
    }
    if (btn.getAttribute('data-tour') !== id) btn.setAttribute('data-tour', id);
  }

  /* ---------------- HOW THINGS WORK: play one from settings ---------------- */

  function play(id) {
    var d = def(id), g = d && d.go, to = null, params = {}, a, t0;
    if (!d || !D) return false;
    if (cur) stop();
    if (g) {
      if (g.obj && SB.Desk && SB.Desk.art) { a = null; try { a = SB.Desk.art(g.obj); } catch (e) { a = null; } if (a && a.route) { to = a.route; params = a.params || {}; } }
      if (!to) to = g.route || null;
      if (g.params) Object.keys(g.params).forEach(function (k) { params[k] = g.params[k]; });
    }
    try { if (to && SB.UI.go) SB.UI.go(to, params); } catch (e) { to = null; }
    if (g && g.todo && SB.UI.evening && SB.UI.evening.open) setTimeout(function () { try { SB.UI.evening.open(); } catch (e) { /* fine */ } }, 250);
    t0 = Date.now();
    (function tryRun() {
      if (run(id, { force: true })) return;
      if (Date.now() - t0 < PLAY_WAIT_MS) { setTimeout(tryRun, 200); return; }
      /* it can't be shown from here: it plays by itself the next time its screen is up */
      delete R()[id];
      write(id, false);
      if (SB.UI.toast) SB.UI.toast((d.when ? d.when + ' ' : '') + U('later'), 'info');
    })();
    return true;
  }

  /* ---------------- the timer ---------------- */

  function tick() {
    try {
      var s, e;
      if (cur) { follow(false); return; }
      s = game(); e = s ? env(s) : null;
      again(s, e);
      maybe(s, e);
    } catch (e) { if (SB.log) SB.log('warn', 'SB.UI.tour', String(e && e.message)); }
  }
  if (D) {
    var startTimer = function () { if (typeof setInterval === 'function') setInterval(tick, TICK_MS); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', startTimer); else startTimer();
  }

  SB.UI.tour = {
    maybe: function () { return maybe(null, null); }, run: run, play: play, stop: stop, list: list,
    active: function () { return !!cur; },
    seen: seen, off: off, setOff: setOff,
    util: { due: due, dueAll: dueAll, place: place, steps: steps, chain: chain, sels: sels, seenIn: seenIn, stepFlags: stepFlags, pending: pending, mark: mark, valueOf: valueOf,
            afters: afters, finish: function (id) { finish({ id: id }); }, QUIET: QUIET, THING_OF: THING_OF, RULES: RULES.map(function (r) { return r[0]; }),
            /* forget which tours were started in this session (the save's seen state is not touched): what a loaded save does by itself. For tests. */
            forget: function () { ran = {}; deskUsed = false; waiting = null; } }
  };
})(SB);
