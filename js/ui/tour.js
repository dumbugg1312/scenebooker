/* Scene Booker — js/ui/tour.js
 * SB.UI.tour: every screen explains itself the first time (design/spec/15-show-flow.md section 14.4). The real screen
 * is dimmed with a dark toner wash and one part at a time is lit, outlined in highlighter, with a torn paper scrap
 * taped beside it (never over it, never over the frame's bands, never off screen) and a hand-drawn arrow to it. The
 * scrap says what the part is and how you use it, what it costs, and why it matters for booking a real show. The words
 * are SB.Content.tours (js/content/tours.js). Looks: css/flow-tour.css (prefix tr-).
 *
 * No screen calls in: the tour watches which screen and which part of it is up (SB.UI.route() and what is in the DOM)
 * on a light timer, the way js/ui/frame.js keeps up, and starts a tour the first time one is due.
 *
 *   maybe()          start the tour that is due now, if one is (the timer calls it; safe to call any time)
 *   run(id, opts)    play a tour now. opts.force plays it again even if it was seen; opts.onEnd(skipped) after.
 *                    -> true when it started (false when none of its steps is on screen)
 *   active()         true while a tour runs (the walkthrough's tape waits on it)
 *   seen(id)         whether state.story.tours[id] is set
 *   list()           [{ id, name, where, seen }] in the order of HOW THINGS WORK (js/ui/screens/settings.js)
 *   play(id)         from HOW THINGS WORK: go to that screen when it can and play the tour; when it can't be reached
 *                    now, it is marked unseen so it plays by itself the next time it is on screen
 *   stop()           end the running tour without marking it seen
 *   util             the parts that run without a DOM: due(env, seen), place(target, w, h, area, gap), steps(id), chain(id)
 *
 * A step is { sel (a selector, or a list tried in order), title, body, cost, why }. A step whose part is not on screen
 * is skipped; a tour with no step on screen does not start. While a tour runs nothing under the wash can be pressed.
 * Keys: Enter or the right arrow goes on, the left arrow goes back, Escape skips. Seen tours are kept in
 * state.story.tours[id] = day (through SB.UI.act; the object is made the first time).
 * A small "?" (data-tut tour-again) sits on the open close-up's corner and on the to-do sheet, and plays the tour of
 * what is in front of the player again.
 * Safe in Node: with no document nothing is built and no timer runs.
 */
(function (SB) {
  'use strict';

  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var W = typeof window !== 'undefined' ? window : null;

  var TICK_MS = 350, SETTLE_MS = 700, MISS_TICKS = 4, PLAY_WAIT_MS = 3200;
  var BAND_TOP = 82, BAND_BOTTOM = 852, STAGE_W = 1600, STAGE_H = 1000;          // the frame's bands, in stage units

  /* which tour is due, most specific first: a sheet on top of a screen wins over the screen under it */
  var DATES_ON = ['[data-tut="nb-tab"][data-tut-ref="dates"][aria-selected="true"]', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-current="page"]',
                  '[data-tut="nb-tab"][data-tut-ref="dates"][aria-current="true"]', '[data-tut="nb-tab"][data-tut-ref="dates"][aria-pressed="true"]',
                  '[data-tut="nb-tab"][data-tut-ref="dates"].is-on'].join(', ');
  var RULES = [
    ['todo',    function (e) { return e.has('[data-tut="todo-job"], [data-tut="todo-activity"]'); }],
    ['pay',     function (e) { return e.has('[data-tut="settle-sheet"]'); }],
    ['ratings', function (e) { return e.route === 'ratings'; }],
    ['door',    function (e) { return e.route === 'night' && !e.has('[data-tut="settle-sheet"]'); }],
    ['feed',    function (e) { return e.has('[data-tut="feed-post"]'); }],
    ['thread',  function (e) { return e.route === 'inbox' && e.has('[data-tut="vet-LISTEN"], [data-tut="find-room"], [data-tut="vet"]'); }],
    ['rooms',   function (e) { return e.has('[data-tut="room-row"]'); }],
    ['phone',   function (e) { return e.route === 'inbox' && e.has('.ph-convs, .ph-empty'); }],
    ['dates',   function (e) { return e.has(DATES_ON); }],
    ['show',    function (e) { return (e.route === 'show' || e.route === 'shows') && e.has('.fs-stages, [data-tut="next-go"]') && !e.has(DATES_ON); }],
    ['mat',     function (e) { return e.route === 'flyerdesk' && e.has('[data-tut="checklist"]'); }],
    ['folder',  function (e) { return e.route === 'files'; }],
    ['desk',    function (e) { return e.route === 'desk' && !!e.deskReady; }]
  ];
  var NO_AGAIN = { desk: 1, door: 1, ratings: 1, pay: 1 };                       // full screens and the bare desk: no close-up to put a "?" on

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
  function steps(id) {
    var out = [];
    chain(id).forEach(function (t) { (def(t).steps || []).forEach(function (s) { out.push({ tour: t, step: s }); }); });
    return out;
  }

  /* ---------------- the parts that need no DOM ---------------- */

  /* due(env, seen) -> the id of the first tour whose screen is up and that seen(id) says is not seen yet, or null.
   * env: { route, has(selector) -> bool, deskReady } */
  function due(env, seenFn) {
    var i, id;
    if (!env) return null;
    for (i = 0; i < RULES.length; i++) {
      id = RULES[i][0];
      if (!def(id)) continue;
      if (seenFn && seenFn(id)) continue;
      try { if (RULES[i][1](env)) return id; } catch (e) { /* a screen half drawn: not yet */ }
    }
    return null;
  }

  /* place(target, w, h, area, gap) -> { x, y, side }: where a card of w by h goes beside target ({ l, t, r, b }),
   * kept inside area ({ l, t, r, b }). The side with the most room is tried first; the card never covers the target
   * when any side has room, and when none has, it covers as little of it as it can. */
  function place(t, w, h, area, gap) {
    var g = gap || 0, cands, best = null;
    function clamp(v, lo, hi) { return hi < lo ? lo : Math.max(lo, Math.min(hi, v)); }
    function over(x, y) {
      var ox = Math.max(0, Math.min(x + w, t.r + g / 2) - Math.max(x, t.l - g / 2)),
          oy = Math.max(0, Math.min(y + h, t.b + g / 2) - Math.max(y, t.t - g / 2));
      return ox * oy;
    }
    var cx = (t.l + t.r) / 2 - w / 2, cy = (t.t + t.b) / 2 - h / 2;
    cands = [
      { side: 'right', room: area.r - t.r, x: t.r + g, y: cy },
      { side: 'left', room: t.l - area.l, x: t.l - g - w, y: cy },
      { side: 'below', room: area.b - t.b, x: cx, y: t.b + g },
      { side: 'above', room: t.t - area.t, x: cx, y: t.t - g - h }
    ];
    /* a side counts its room against the card's own size in that direction */
    cands.forEach(function (c) { c.fit = (c.side === 'right' || c.side === 'left') ? c.room - w - g : c.room - h - g; });
    cands.sort(function (a, b) { return b.fit - a.fit; });
    cands.forEach(function (c) {
      var x = clamp(c.x, area.l, area.r - w), y = clamp(c.y, area.t, area.b - h), o = over(x, y);
      if (!best || o < best.o - 0.5) best = { x: x, y: y, side: c.side, o: o };
    });
    return { x: Math.round(best.x), y: Math.round(best.y), side: best.side };
  }

  /* ---------------- the state ---------------- */

  var ran = {}, ranFor = null;                                    // started this session: not due again before the save says so
  function game() { try { return SB.UI.game ? SB.UI.game() : null; } catch (e) { return null; } }
  /* the tours started in this game; a new game or a loaded save (a new state object) starts with none */
  function R() { var g = game(); if (g !== ranFor) { ran = {}; ranFor = g; } return ran; }
  function seenIn(s, id) { var t = s && s.story && s.story.tours; return !!(t && t[id] !== undefined && t[id] !== null && t[id] !== false); }
  function seen(id) { return seenIn(game(), id); }
  function seenNow(id) { return !!R()[id] || seen(id); }
  function write(ids, on) {
    if (!SB.UI.act || !game()) return;
    SB.UI.act(function (s) {
      var st = s.story || (s.story = {}), t = st.tours || (st.tours = {}), d = s.clock && typeof s.clock.day === 'number' ? s.clock.day : 0;
      ids.forEach(function (id) { if (on) t[id] = d; else delete t[id]; });
      return { ok: true };
    });
  }

  function list() {
    return order().map(function (id) { var d = def(id); return { id: id, name: d.name || id, where: d.where || '', seen: seen(id) }; });
  }

  /* ---------------- the DOM ---------------- */

  function h(tag, a, kids) { return SB.UI.h(tag, a, kids); }
  function unit() { try { return (SB.UI.unit && SB.UI.unit()) || 1; } catch (e) { return 1; } }
  function vw() { return (W && W.innerWidth) || (D && D.documentElement && D.documentElement.clientWidth) || 1280; }
  function vh() { return (W && W.innerHeight) || (D && D.documentElement && D.documentElement.clientHeight) || 800; }
  function route() { try { return (SB.UI.route && SB.UI.route()) || ''; } catch (e) { return ''; } }
  function cutscene() { try { return !!(SB.Cutscene && SB.Cutscene.playing && SB.Cutscene.playing()); } catch (e) { return false; } }

  function shown(el) {
    var r, cs;
    if (!el || !el.getBoundingClientRect || el.isConnected === false) return false;
    if (el.closest && (el.closest('.tr') || el.closest('[hidden]') || el.closest('[inert]'))) return false;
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
      if (loose && el.isConnected !== false && !(el.closest && (el.closest('[hidden]') || el.closest('.tr'))) && el.getClientRects && el.getClientRects().length) return el;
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

  /* something else is on top of the screen: a card that is not the to-do sheet, the walkthrough's big card */
  function blocked() {
    var cards = D.querySelectorAll('.sb-scrim:not(.is-leaving)'), i;
    for (i = 0; i < cards.length; i++) if (!cards[i].querySelector('.ev-card')) return true;
    return has('.sy-card') || has('.sb-popover');
  }
  function deskReady(s) {
    var c;
    if (!SB.Tutorial || !SB.Tutorial.current) return true;
    try { c = SB.Tutorial.current(s); } catch (e) { return true; }
    return !c || c.step !== 'TIME';
  }
  /* what is on screen; the walkthrough is only asked about on the desk */
  function env(s) { var r = route(); return { route: r, has: has, deskReady: r === 'desk' ? deskReady(s) : false }; }

  /* ---------------- running a tour ---------------- */

  var cur = null, keyOff = null, resizeOff = null;

  function stamp(text) { return h('span', { class: 'tr-stamp', text: text }); }
  function build(name) {
    var c = {};
    c.block = h('div', { class: 'tr-block', aria: { hidden: 'true' }, on: { mousedown: swallow, click: swallow, touchstart: swallow, wheel: swallow } });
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
    c.back = h('button', { type: 'button', class: 'tr-btn tr-back pz-hl', data: { tut: 'tour-back', fk: 'tour-back' }, aria: { label: U('backSay') }, text: U('back'), on: { click: function () { go(-1); } } });
    c.next = h('button', { type: 'button', class: 'tr-btn tr-next pz-hl', data: { tut: 'tour-next', fk: 'tour-next' }, text: U('next'), on: { click: function () { go(1); } } });
    c.skip = h('button', { type: 'button', class: 'tr-btn tr-skip pz-hl', data: { tut: 'tour-skip', fk: 'tour-skip' }, aria: { label: U('skipSay') }, text: U('skip'), on: { click: function () { end(true); } } });
    c.card = h('div', { class: 'tr-card', role: 'dialog', aria: { modal: 'true', labelledby: 'tr-title', describedby: 'tr-body' } }, [
      h('span', { class: 'tr-tape tr-tape--l', aria: { hidden: 'true' } }), h('span', { class: 'tr-tape tr-tape--r', aria: { hidden: 'true' } }),
      h('div', { class: 'tr-top' }, [c.kick, c.count]),
      c.title, c.body, c.cost, c.why,
      h('div', { class: 'tr-btns' }, [c.back, c.next]),
      h('div', { class: 'tr-foot' }, [c.skip, h('span', { class: 'tr-keys', text: U('keys') })])
    ]);
    c.root = h('div', { class: 'tr', data: { tour: '' } }, [c.block, c.hole, c.arrow, c.card]);
    return c;
  }
  function swallow(e) { if (e && e.target && cur && cur.ui && cur.ui.card.contains(e.target)) return; if (e && e.preventDefault && e.cancelable) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); }

  /* which of the steps are on screen right now (each looked for once, scrolled to if it must be) */
  function available() { return cur.list.map(function (x) { return !!find(x.step, true); }); }

  function run(id, opts) {
    var o = opts || {}, d = def(id), list, on, first, i, ui;
    if (!D || !d || !SB.UI || !SB.UI.h) return false;
    if (cur) { if (!o.force) return false; stop(); }
    if (!o.force && seenNow(id)) return false;
    list = steps(id);
    if (!list.length) return false;
    cur = { id: id, ids: chain(id), list: list, idx: -1, el: null, miss: 0, key: '', onEnd: o.onEnd || null,
            prev: D.activeElement, name: d.name || id };
    on = available();
    first = -1;
    for (i = 0; i < on.length; i++) if (on[i]) { first = i; break; }
    if (first < 0) { cur = null; return false; }
    cur.total = on.filter(Boolean).length;
    cur.ids.forEach(function (x) { R()[x] = true; });
    ui = cur.ui = build(cur.name);
    D.body.appendChild(ui.root);
    D.body.classList.add('tr-on');
    /* the window's capture phase: ahead of every screen's keys, the close-up's Escape and the desk's number keys */
    (function (tg) { tg.addEventListener('keydown', onKey, true); keyOff = function () { tg.removeEventListener('keydown', onKey, true); }; })(W && W.addEventListener ? W : D);
    if (W && W.addEventListener) { W.addEventListener('resize', relayout); resizeOff = function () { W.removeEventListener('resize', relayout); }; }
    show(first, 1);
    /* the walkthrough's tape and strip wait under the tour: tell it now, not at the next click */
    if (SB.UI.story && SB.UI.story.retape) { try { SB.UI.story.retape(); } catch (e) { /* fine */ } }
    return true;
  }

  /* a step that went away since the tour started is passed over */
  function show(i, dir) {
    var step, el;
    while (i >= 0 && i < cur.list.length) {
      step = cur.list[i].step;
      el = find(step, true);
      if (el) break;
      i += dir;
    }
    if (i < 0 || i >= cur.list.length) { if (dir > 0) end(false); return; }
    cur.idx = i; cur.el = el; cur.miss = 0; cur.key = '';
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* fine */ }
    fill(step);
    layout();
    try { cur.ui.next.focus({ preventScroll: true }); } catch (e) { /* fine */ }
  }
  function nth() {
    var n = 0, i, on = available();
    for (i = 0; i <= cur.idx; i++) if (on[i]) n++;
    /* the count is what is on screen now: a step that went away since the tour started is not counted (it said "of 11" and showed 10) */
    var ahead = on.slice(cur.idx + 1).filter(Boolean).length;
    return { n: Math.max(1, n), of: Math.max(1, n) + ahead, last: !ahead, first: on.slice(0, cur.idx).indexOf(true) < 0 };
  }
  function fill(step) {
    var ui = cur.ui, p = nth(), part = def(cur.list[cur.idx].tour);
    ui.kick.textContent = (part && (part.part ? (def(part.part) || {}).name : part.name)) || cur.name;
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
    ui.card.classList.remove('is-in'); void ui.card.offsetWidth; ui.card.classList.add('is-in');
  }

  /* the stage's middle, between the frame's bands (or the whole stage when the frame is down), inside the window */
  function area() {
    var u = unit(), w = vw(), hh = vh(), ox = (w - STAGE_W * u) / 2, oy = (hh - STAGE_H * u) / 2,
        framed = D.body.classList.contains('sb-framed'), a;
    a = { l: Math.max(8, ox + 8 * u), r: Math.min(w - 8, ox + (STAGE_W - 8) * u),
          t: Math.max(8, oy + (framed ? BAND_TOP + 6 : 8) * u), b: Math.min(hh - 8, oy + (framed ? BAND_BOTTOM - 6 : STAGE_H - 8) * u) };
    if (a.r - a.l < 200) { a.l = 8; a.r = w - 8; }
    if (a.b - a.t < 160) { a.t = 8; a.b = hh - 8; }
    return a;
  }
  function relayout() { if (cur) { cur.key = ''; layout(); } }
  function layout() {
    var ui = cur.ui, el = cur.el, r, u = unit(), pad = Math.max(4, 7 * u), t, cw, ch, p, key, a;
    if (!el) return;
    r = el.getBoundingClientRect();
    key = [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), vw(), vh(), cur.idx].join(',');
    if (key === cur.key) return;
    cur.key = key;
    t = { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
    ui.hole.style.left = t.l + 'px'; ui.hole.style.top = t.t + 'px';
    ui.hole.style.width = (t.r - t.l) + 'px'; ui.hole.style.height = (t.b - t.t) + 'px';
    a = area();
    cw = ui.card.offsetWidth || 360; ch = ui.card.offsetHeight || 240;
    p = place(t, cw, ch, a, Math.max(18, 30 * u));
    ui.card.style.left = p.x + 'px'; ui.card.style.top = p.y + 'px';
    ui.card.setAttribute('data-side', p.side);
    arrow(t, { l: p.x, t: p.y, r: p.x + cw, b: p.y + ch });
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
    path = 'M' + f(a.x) + ' ' + f(a.y) + ' Q' + f(mx) + ' ' + f(my) + ' ' + f(b.x) + ' ' + f(b.y);
    head = 'M' + f(p1.x) + ' ' + f(p1.y) + ' L' + f(b.x) + ' ' + f(b.y) + ' L' + f(p2.x) + ' ' + f(p2.y);
    cur.ui.arrow.innerHTML = '<svg width="' + w + '" height="' + hh + '" viewBox="0 0 ' + w + ' ' + hh + '">' +
      '<path class="tr-ink" d="' + path + '"/><path class="tr-ink" d="' + head + '"/>' +
      '<path class="tr-hl" d="' + path + '"/><path class="tr-hl" d="' + head + '"/></svg>';
  }
  function f(n) { return String(Math.round(n * 10) / 10); }

  function go(dir) {
    if (!cur) return;
    if (dir > 0 && nth().last) { end(false); return; }
    if (dir < 0 && nth().first) return;
    show(cur.idx + dir, dir);
  }

  function onKey(e) {
    var k = e.key, focusables, i;
    if (!cur) return;
    if (k === 'Tab') {
      focusables = [cur.ui.back, cur.ui.next, cur.ui.skip].filter(function (b) { return !b.disabled; });
      i = focusables.indexOf(D.activeElement);
      e.preventDefault(); e.stopPropagation();
      i = e.shiftKey ? (i <= 0 ? focusables.length - 1 : i - 1) : (i + 1) % focusables.length;
      try { focusables[i].focus(); } catch (er) { /* fine */ }
      return;
    }
    /* Enter or Space on BACK or SKIP presses that button */
    if ((k === 'Enter' || k === ' ') && D.activeElement && (D.activeElement === cur.ui.back || D.activeElement === cur.ui.skip)) { e.stopPropagation(); return; }
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (k === 'Enter' || k === 'ArrowRight' || k === ' ') go(1);
    else if (k === 'ArrowLeft') go(-1);
    else if (k === 'Escape') end(true);
  }

  function teardown() {
    var c = cur;
    if (!c) return null;
    cur = null;
    if (keyOff) { keyOff(); keyOff = null; }
    if (resizeOff) { resizeOff(); resizeOff = null; }
    if (c.ui && c.ui.root.parentNode) c.ui.root.parentNode.removeChild(c.ui.root);
    D.body.classList.remove('tr-on');
    if (c.prev && c.prev.focus && c.prev.isConnected !== false) { try { c.prev.focus({ preventScroll: true }); } catch (e) { /* gone */ } }
    return c;
  }
  function end(skipped) {
    var c = teardown();
    if (!c) return;
    write(c.ids, true);
    if (typeof c.onEnd === 'function') { try { c.onEnd(!!skipped); } catch (e) { /* fine */ } }
    if (SB.UI.story && SB.UI.story.retape) { try { SB.UI.story.retape(); } catch (e) { /* fine */ } }
  }
  function stop() {
    var c = teardown();
    if (c) c.ids.forEach(function (x) { delete R()[x]; });
  }

  /* keep up with a screen that redraws under the tour: find the part again, or pass over it once it is gone */
  function follow() {
    var step = cur.list[cur.idx] && cur.list[cur.idx].step;
    if (cutscene() || !game()) { stop(); return; }
    if (!step) return;
    if (!cur.el || cur.el.isConnected === false || !shown(cur.el)) {
      var el = find(step, false);
      if (el) { cur.el = el; cur.key = ''; cur.miss = 0; }
      else if (++cur.miss >= MISS_TICKS) { show(cur.idx + 1, 1); return; }
      else return;
    }
    layout();
  }

  /* ---------------- starting one when it is due ---------------- */

  /* The pay sheet is drawn in one go and goes away with one press (PAY EVERYBODY, which the walkthrough's tape points
     at). Waiting the settle time there let a quick press pay before its tour ever came up, so the first pay sheet went
     by with no tour: its tour starts on the first tick it is due. */
  var AT_ONCE = { pay: 1 };
  var pending = null;
  function maybe(s, e) {
    var id;
    if (!D || !D.body || cur) return null;
    s = s || game();
    if (!s || cutscene() || blocked()) { pending = null; return null; }
    id = due(e || env(s), seenNow);
    if (!id) { pending = null; return null; }
    if (AT_ONCE[id]) { pending = null; return run(id) ? id : null; }
    if (!pending || pending.id !== id) { pending = { id: id, at: Date.now() }; return null; }
    if (Date.now() - pending.at < SETTLE_MS) return null;
    pending = null;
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
      id = due(e, null);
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
      write([id], false);
      if (SB.UI.toast) SB.UI.toast((d.when ? d.when + ' ' : '') + U('later'), 'info');
    })();
    return true;
  }

  /* ---------------- the timer ---------------- */

  function tick() {
    try {
      var s, e;
      if (cur) { follow(); return; }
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
    seen: seen,
    util: { due: due, place: place, steps: steps, chain: chain, sels: sels, seenIn: seenIn, RULES: RULES.map(function (r) { return r[0]; }) }
  };
})(SB);
