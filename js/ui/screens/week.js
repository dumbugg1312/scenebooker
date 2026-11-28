/* Scene Booker — ui/screens/week.js (the play loop; the route week lands on the notebook's DATES page)
 * The calendar close-up is retired (spec 15 section 14.2): the notebook's DATES page is the month to read and tonight's
 * jobs are done from the to-do list on the desk. What stays here is the play loop. Time: the turn is one evening. The
 * engine stops at each evening (E.STOP.EVENING); CALL IT A NIGHT (on the pinned clock, js/ui/nightclock.js: the one
 * place a night is called) is Week.endNight, and the loop below then plays it out: the show if there is one, the
 * evening send, the next morning, up to the next evening, a decision, a show night or the end of the week (the clock
 * closes the week). A decision arrives as a note slapped on top with its choices as tear-off tabs showing their costs.
 * The loop runs while this screen is mounted hidden at the desk (js/desk/scene.js); mounted visible (the old route week,
 * still linked from a few places), it shows the notebook's tabs and DATES (SB.UI.notebookTabs, SB.UI.notebookDates in
 * js/ui/screens/notebook.js, guarded) and keeps the loop running the same way.
 * It also exports SB.UI.calKit, the paste-up hand other screens draw with.
 * Reads views, calls actions through SB.UI.act, computes no rule.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.week = {
    title: 'Dates',
    openShow: 'Open the show',
    chase: 'chase',
    replyTitle: 'An answer came back',
    answerNow: 'answer now',
    later2: 'later',
    needByTitle: 'Still waiting',
    keepWaiting: 'keep waiting',
    moveOn: 'move on',
    stageTitle: 'Something changed',
    close: 'got it'
  };

  var STAGES_SHOWN = {};            // stage cards already shown (display memory)
  var SEEN = { stop: null };        // the reply or need-by stop already shown, across the desk's loop and the calendar's
  var LT = {};                      // lettering already drawn (display memory)
  var GRAIN = null, GRAINRES = 0;   // the copier's grit for the page, drawn once per raster scale
  var TONER = '#141413', PENCIL = '#6d6a62';

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function C() { return SB.UI.C; }
  function L(key, ctx) { return SB.text.label('ui.week.' + key, ctx); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'week', String(e && e.message)); return fb; } }
  function K() { return SB.DeskKit; }
  function r1(n) { return Math.round(n * 10) / 10; }
  /* the pastel sticky-note names are the copy stock now (css/finish.css --pp-*) */
  var STOCK = { white: 'white', bone: 'buff', canary: 'buff', goldenrod: 'kraft', blue: 'blue', mint: 'green', pink: 'salmon', newsprint: 'news' };
  function stock(name) { return 'var(--pp-' + (STOCK[name] || 'white') + ')'; }

  /* ---------------- the paste-up kit, as small pictures in the page ---------------- */

  /* every picture is drawn in page units and shown in --p (one px of the old 1280 x 800 layout): it keeps its place on the stage */
  function svg(w, ht, inner, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + r1(w) + ' ' + r1(ht) + '" style="' +
           (extra && extra.indexOf('none') >= 0 ? 'width:100%;height:100%' : 'width:calc(var(--p) * ' + r1(w) + ')') + '" aria-hidden="true" focusable="false"' + (extra || '') + '>' + inner + '</svg>';
  }
  function pic(w, ht, inner, cls) { return h('span', { class: 'cc-pic' + (cls ? ' ' + cls : ''), aria: { hidden: 'true' }, html: svg(w, ht, inner, cls === 'cc-pastx' ? ' preserveAspectRatio="none"' : '') }); }
  /** Jagged marker capitals (the flyers' headline hand) as an inline picture. o: { fill, max, say, cls } */
  function mk(text, size, o) {
    o = o || {};
    var t = String(text == null ? '' : text), key = 'm|' + t + '|' + size + '|' + (o.fill || '') + '|' + (o.max || ''), d, k = K(), w, s = size;
    if (!t) return null;
    d = LT[key];
    if (!d) {
      w = k.markerWidth(t, s);
      if (o.max && w > o.max) { s = Math.max(8, s * o.max / w); w = k.markerWidth(t, s); }
      d = LT[key] = svg(w + 10, s * 1.32 + 6, k.marker(t, 5, s + 3, s, { fill: o.fill || TONER, seed: t }));
    }
    return h('span', { class: 'cc-lt' + (o.cls ? ' ' + o.cls : ''), role: o.say === false ? null : 'img', aria: o.say === false ? { hidden: 'true' } : { label: t }, html: d });
  }
  /** Sharpie handwriting (for what is written on notes). */
  function hand(text, size, o) {
    o = o || {};
    var t = String(text == null ? '' : text), key = 'h|' + t + '|' + size + '|' + (o.stroke || '') + '|' + (o.max || ''), d, k = K(), s = size, w;
    if (!t) return null;
    d = LT[key];
    if (!d) {
      w = k.letterWidth(t, s);
      if (o.max && w > o.max) { s = Math.max(7, s * o.max / w); w = k.letterWidth(t, s); }
      d = LT[key] = svg(w + 6, s * 1.45 + 4, k.letter(t, 3, s + 3, s, { stroke: o.stroke || TONER, weight: 1.5 }));
    }
    return h('span', { class: 'cc-lt' + (o.cls ? ' ' + o.cls : ''), role: o.say === false ? null : 'img', aria: o.say === false ? { hidden: 'true' } : { label: t }, html: d });
  }
  /** A scissor cut or a torn edge, from the shared set (css/finish.css --edge-*); torn: ripped off the pad. The seed picks the cut. */
  function cut(seed, torn) {
    var r = K().rng('cut' + seed);
    return torn ? 'var(--edge-torn-t)' : 'var(--edge-cut-' + (1 + Math.floor(r.next() * 3)) + ')';
  }
  /** The same with the bottom-right corner folded up: the sign that a note can be picked up and moved. */
  function cutEar(seed, ear) {
    var r = K().rng('ear' + seed), e = 'calc(var(--p) * ' + (ear || 15) + ')';
    function q(a) { return 'calc(var(--p) * ' + r1(r.next() * a) + ')'; }
    return 'polygon(' + q(2) + ' ' + q(2) + ', calc(60% + ' + q(3) + ') ' + q(2) + ', calc(100% - ' + q(2) + ') ' + q(2) + ', calc(100% - ' + q(2) + ') calc(100% - ' + e + '), ' +
           'calc(100% - ' + e + ') 100%, calc(35% + ' + q(4) + ') calc(100% - ' + q(2) + '), ' + q(2) + ' calc(100% - ' + q(2) + '))';
  }
  /** A piece of copy paper behind a thing: the stock, cut; the parent carries the hard paste-up shadow. */
  function sheet(stk, seed, o) {
    o = o || {};
    return h('span', { class: 'cc-paper' + (o.cls ? ' ' + o.cls : ''), aria: { hidden: 'true' },
                       style: { '--stk': stock(stk), '--edge': o.ear ? cutEar(seed, o.ear) : cut(seed, o.torn) } });
  }
  /** The lifted corner: the back of the paper turned up. */
  function ear(stk, size) {
    var s = size || 15;
    return pic(s, s, '<path d="M0 0L' + s + ' 0L0 ' + s + 'Z" fill="' + (stk === 'white' ? '#d6d2c6' : '#f4f2ea') + '" stroke="' + TONER + '" stroke-width="1.2" stroke-opacity=".5"/>' +
                             '<path d="M0 0L' + s + ' 0L' + (s * 0.55) + ' ' + (s * 0.55) + 'Z" fill="#000" fill-opacity=".14"/>', 'cc-ear');
  }
  /** The open sign: a label-maker strip, white embossed capitals on black tape. */
  function strip(text, hot) { return h('span', { class: 'cc-strip' + (hot ? ' is-hot' : ''), aria: { hidden: 'true' }, text: String(text).toUpperCase() }); }
  /** The choose sign: a tear-off tab. o: { label, cost, likely, why, note, disabled, on, n, hot, fk, id, say, tut, ref }
   *  cost is what it takes (money, or hours from SB.Clock.cost); why says why it is crossed out; note is a small line under it. */
  function tab(o) {
    var say = (o.n ? o.n + '. ' : '') + (o.say || o.label) + (o.cost ? ', ' + o.cost : '') + (o.likely ? ', ' + o.likely : '') + (o.note ? ', ' + o.note : '') + (o.disabled && o.why ? ', ' + o.why : '');
    return h('button', { type: 'button', class: 'cc-tab pz-hl' + (o.hot ? ' is-hot' : '') + (o.on2 ? ' is-on' : '') + (o.cls ? ' ' + o.cls : ''), disabled: !!o.disabled,
                         role: o.role || null, data: { fk: o.fk || null, option: o.id || null, tut: o.tut || null, 'tut-ref': o.ref || null }, title: o.disabled && o.why ? o.why : null,
                         aria: { label: say, checked: o.role === 'radio' ? (o.on2 ? 'true' : 'false') : null },
                         on: { click: function (e) { e.stopPropagation(); if (!o.disabled) o.on(e); } } }, [
      o.n ? h('span', { class: 'cc-tab-n', aria: { hidden: 'true' }, text: String(o.n) }) : null,
      o.lead || null,
      h('span', { class: 'cc-tab-l', text: o.label }),
      o.cost ? h('span', { class: 'cc-tab-cost', text: o.cost }) : null,
      o.likely ? h('span', { class: 'cc-tab-likely', text: o.likely }) : null,
      o.note ? h('span', { class: 'cc-tab-likely', text: o.note }) : null,
      o.disabled && o.why ? h('span', { class: 'cc-tab-why', text: o.why }) : null,
      h('span', { class: 'cc-tab-foot', aria: { hidden: 'true' } }),
      o.cls && o.cls.indexOf('cc-tab--sign') >= 0 ? h('span', { class: 'cc-tab-tape', aria: { hidden: 'true' } }) : null
    ]);
  }
  function tabsRow(list) { return h('div', { class: 'cc-tabs' }, list.map(function (t, i) { t.n = t.n === false ? null : i + 1; return tab(t); })); }
  /** The tick sign: a drawn box. */
  function boxArt(on, seed, hot) {
    var k = K();
    return k.rect(3, 3, 15, 15, { seed: 'bx' + seed, sw: 2.4, wob: 0.7, over: 1.5, fill: '#f4f2ea' }) +
           (on ? k.path([[5, 10], [10, 17], [22, 1]], { seed: 'bt' + seed, sw: 3.2, stroke: hot || TONER, wob: 0.6 }) : '');
  }
  /** A head and shoulders, xeroxed: gen 0 solid toner, 1 halftone, 2 open; crossed out in hot ink. */
  function headArt(cx, by, s, gen, crossed, hot) {
    var fill = gen === 0 ? TONER : (gen === 1 ? 'url(#dk-ht3)' : '#f4f2ea'), out;
    out = '<path d="M' + r1(cx - s * 0.9) + ' ' + r1(by) + 'L' + r1(cx - s * 0.78) + ' ' + r1(by - s * 0.55) + 'L' + r1(cx - s * 0.3) + ' ' + r1(by - s * 0.78) + 'L' + r1(cx + s * 0.3) + ' ' + r1(by - s * 0.78) +
          'L' + r1(cx + s * 0.78) + ' ' + r1(by - s * 0.55) + 'L' + r1(cx + s * 0.9) + ' ' + r1(by) + 'Z" fill="' + fill + '" stroke="' + TONER + '" stroke-width="1.4"/>' +
          '<path d="M' + r1(cx - s * 0.36) + ' ' + r1(by - s * 1.0) + 'L' + r1(cx - s * 0.4) + ' ' + r1(by - s * 1.4) + 'L' + r1(cx - s * 0.18) + ' ' + r1(by - s * 1.68) + 'L' + r1(cx + s * 0.2) + ' ' + r1(by - s * 1.68) +
          'L' + r1(cx + s * 0.4) + ' ' + r1(by - s * 1.4) + 'L' + r1(cx + s * 0.34) + ' ' + r1(by - s * 1.0) + 'Z" fill="' + fill + '" stroke="' + TONER + '" stroke-width="1.4"/>';
    if (crossed) out += '<path d="M' + r1(cx - s) + ' ' + r1(by - s * 1.8) + 'L' + r1(cx + s) + ' ' + r1(by) + 'M' + r1(cx + s) + ' ' + r1(by - s * 1.8) + 'L' + r1(cx - s) + ' ' + r1(by) + '" stroke="' + hot + '" stroke-width="2.6"/>';
    return out;
  }
  function stampArt(text, w, ht, seed, ink) {
    var k = K();
    return '<g opacity=".88">' + k.rect(3, 3, w - 6, ht - 6, { seed: 'st1' + seed, sw: 3.2, stroke: ink || TONER, wob: 1.2 }) +
           k.rect(8, 8, w - 16, ht - 16, { seed: 'st2' + seed, sw: 1.4, stroke: ink || TONER, wob: 1 }) +
           k.marker(text, w / 2, ht / 2 + ht * 0.2, ht * 0.42, { anchor: 'middle', fill: ink || TONER, maxWidth: w - 24, seed: seed }) + '</g>';
  }
  function cityInk(s, i) {
    var p = safe(function () { return SB.Cities.pack(s); }, null), inks = p && p.style && p.style.cityInks;
    return K().ink(inks && inks[i || 0] ? inks[i || 0] : (i ? 'fluorPink' : 'fireRed'));
  }
  function chipText(c) {
    var lab = (SB.Content.ui.c && SB.Content.ui.c.chip && SB.Content.ui.c.chip[c.k] !== undefined) ? SB.Content.ui.c.chip[c.k] : String(c.k || '').toLowerCase(),
        v = c.v, mid = Array.isArray(v) ? (Number(v[0]) + Number(v[1])) / 2 : Number(v), val;
    if (c.k === 'MONEY') val = Array.isArray(v) ? SB.text.money(Math.abs(v[0])) + '-' + SB.text.money(Math.abs(v[1])) : SB.text.money(Math.abs(mid || 0));
    /* a crowd change made from a multiplier (reach x0.95 gives -0.05) reads as a share of the people, never as "-0" */
    else if (c.k === 'HEADS' && !Array.isArray(v) && mid && Math.abs(mid) < 1) val = Math.max(1, Math.round(Math.abs(mid) * 100)) + '%';
    else val = Array.isArray(v) ? v[0] + '-' + v[1] : (num(mid) ? String(Math.abs(Math.round(mid * 10) / 10)) : '?');
    if (val === '0') return '';
    return (mid > 0 ? '+' : (mid < 0 ? '-' : '')) + val + (lab ? ' ' + lab + (c.who ? ' ' + c.who : '') : '');
  }
  /** The copier's grit, laid over the page: the same toner pass the desk and the flyers get, on blank paper. */
  function grain() {
    var c, x, img, d, i, a, GR = Math.min(2, SB.Finish && SB.Finish.res ? SB.Finish.res() : 1);
    if (GRAIN !== null && GRAINRES === GR) return GRAIN;
    GRAIN = ''; GRAINRES = GR;
    try {
      if (typeof document === 'undefined' || !document.createElement) return GRAIN;
      c = document.createElement('canvas');
      if (!c || !c.getContext) return GRAIN;
      c.width = Math.round(760 * GR); c.height = Math.round(620 * GR);
      x = c.getContext('2d');
      if (!x) return GRAIN;
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
      if (K().photocopy(x, c.width, c.height, 'calendar', { streaks: 6 })) {
        /* keep only what the copier added (toner specks, streaks, grit) as dark ink over clear: it lies over paper and table alike */
        img = x.getImageData(0, 0, c.width, c.height); d = img.data;
        for (i = 0; i < d.length; i += 4) { a = 255 - (d[i] + d[i + 1] + d[i + 2]) / 3; d[i] = 20; d[i + 1] = 20; d[i + 2] = 19; d[i + 3] = a < 4 ? 0 : Math.min(255, a * 1.4); }
        x.putImageData(img, 0, 0);
        GRAIN = c.toDataURL('image/png');
      }
    } catch (e) { GRAIN = ''; }
    return GRAIN;
  }
  /** The kit's shared patterns and filters, once per page (halftone fills and the marker's ragged edge use them). */
  function defsEl() { return h('span', { class: 'cc-defs', aria: { hidden: 'true' }, html: svg(1, 1, K().defs()) }); }
  function grainEl() { var g = grain(); return h('span', { class: 'cc-grain', aria: { hidden: 'true' }, style: g ? { backgroundImage: 'url(' + g + ')' } : null }); }

  function mount(root) {
    var running = false, timer = null, kickT = null, cardOpen = false, offPlay, offResize, alive = true,
        syncing = false,              // the night is being played out in one go ('next'): nothing else starts the loop meanwhile
        userPaused = false,           // the player paused the play-out on the tape deck: it does not start again by itself
        dates = null,                 // the DATES page, when this screen is in front (the old route week)
        HOT = TONER;

    function st() { return SB.UI.game(); }
    function act(f) { return SB.UI.act(f); }
    function hidden() { return !!(root && root.closest && root.closest('.dk-loop')); }

    /* ---------------- render: at the desk nothing; in front, the notebook's DATES page ---------------- */

    function render() {
      var s = st();
      if (!alive) return;
      kick();
      if (hidden()) { SB.UI.clear(root); dates = null; return; }      // at the desk this screen only keeps the loop running
      if (s) HOT = cityInk(s, 0);
      if (dates) { safe(function () { dates.draw(); }, null); return; }
      SB.UI.clear(root);
      if (!s || typeof SB.UI.notebookDates !== 'function') { root.appendChild(C().Empty({})); return; }
      dates = safe(function () { return SB.UI.notebookDates(); }, null);
      root.appendChild(h('section', { class: 'nb nb-hub is-dates' }, [
        h('h1', { class: 'cb-sr', text: L('title') }),
        typeof SB.UI.notebookTabs === 'function' ? safe(function () { return SB.UI.notebookTabs('dates'); }, null) : null,
        dates ? dates.el : null
      ]));
    }

    /* ---------------- the play loop: the night played out ---------------- */

    function delay() { var sp = SB.UI.prefs ? SB.UI.prefs.get('speed') : 'normal'; return sp === 'fast' ? 220 : 620; }
    function schedule(ms) { if (timer) clearTimeout(timer); timer = setTimeout(tick, ms); }
    /* resume: play on to the next stop; the shell hears it (the lamp, the reels) */
    function resume() {
      if (!alive || running) return;
      running = true; userPaused = false;
      SB.UI.fire('sb-play', { cmd: 'resume' });
      render(); schedule(0);
    }
    function pause(tell) { running = false; if (timer) { clearTimeout(timer); timer = null; } if (tell) SB.UI.fire('sb-play', { cmd: 'pause' }); if (alive) render(); }
    function tick() {
      var res;
      timer = null;
      if (!running || !alive) return;
      res = stepOnce();
      if (res === 'go' && running) schedule(delay());
      else if (res === 'stop' || res === 'end') pause(true);
    }
    function stopKey(stop) { return stop ? stop.kind + ':' + (stop.messageId || stop.askId || stop.showId || (stop.decision && stop.decision.id) || '') : null; }

    /* Between stops: the clock is in the middle of a night or a morning, with nothing waiting on the player. Time does
     * not sit there: the loop plays on by itself (kick). */
    function between(s) {
      var stop = s && s.clock.stop;
      if (s && s.clock.phase === 'PLAN') return true;                 // an old save made while planning: Week.step plays it
      if (!s || s.clock.phase !== 'PLAY') return false;
      if (!stop) return true;
      if (stop.kind === 'SHOW_NIGHT' || stop.kind === 'SETTLE') return showDone(s, stop.showId);
      if (stop.kind === 'REPLY' || stop.kind === 'NEED_BY') return SEEN.stop === stopKey(stop);
      return false;
    }
    function busyElsewhere() {
      var ov = typeof document !== 'undefined' && document.getElementById ? document.getElementById('overlay') : null;
      if (SB.Cutscene && SB.Cutscene.playing && safe(function () { return SB.Cutscene.playing(); }, false)) return true;
      return !!(ov && ov.classList && ov.classList.contains('is-open'));
    }
    /* checked a moment after a redraw, so a cutscene or a card that is about to open has opened */
    function kick() {
      if (running || syncing || userPaused || cardOpen || kickT) return;
      kickT = setTimeout(function () {
        kickT = null;
        if (!alive || running || syncing || userPaused || cardOpen || busyElsewhere()) return;
        if (between(st())) resume();
      }, 30);
    }

    /** One step of the loop. Returns 'go' (keep going), 'wait' (a card or another screen has it), 'end' or 'stop'. */
    function stepOnce() {
      var s = st(), stop, r;
      if (!s || (s.clock.phase !== 'PLAY' && s.clock.phase !== 'PLAN')) return 'stop';
      if (cardOpen) return 'wait';
      stop = s.clock.stop;
      if (stop) {
        if (stop.kind === 'EVENING') return 'stop';
        if (stop.kind === 'END_OF_WEEK') return 'end';
        if (stop.kind === 'DECISION') { openDecision(stop.decision); return 'wait'; }
        if ((stop.kind === 'SHOW_NIGHT' || stop.kind === 'SETTLE') && !showDone(s, stop.showId)) { SB.UI.go('night', { showId: stop.showId }); return 'wait'; }
        if ((stop.kind === 'REPLY' || stop.kind === 'NEED_BY') && SEEN.stop !== stopKey(stop)) { handleStop(stop); return 'wait'; }
      }
      r = act(function (x) { return SB.Week.step(x); });
      if (!r || r.ok === false) return 'stop';
      stageCards(r.records || []);
      if (!alive) return 'wait';
      if (r.stop) return handleStop(r.stop);
      return 'go';
    }

    /** The night played out in one go, up to the next stop (the 'next' command: the tests, and a new game sitting down). */
    function playOut() {
      var res = 'go', i;
      if (running) pause(true);
      syncing = true;
      try { for (i = 0; i < 400 && res === 'go' && alive; i++) res = stepOnce(); }
      finally { syncing = false; }
      if (res === 'end' || res === 'stop') SB.UI.fire('sb-play', { cmd: 'pause' });
      render();
      return res;
    }

    function showDone(s, id) { var x = s.shows && s.shows[id]; return !x || x.status === 'PLAYED' || x.status === 'CANCELLED'; }

    function handleStop(stop) {
      var s = st();
      switch (stop.kind) {
        case 'EVENING': return 'stop';
        case 'DECISION': openDecision(stop.decision); return 'wait';
        case 'REPLY': SEEN.stop = stopKey(stop); openReply(stop); return 'wait';
        case 'NEED_BY': SEEN.stop = stopKey(stop); openNeedBy(stop); return 'wait';
        case 'SHOW_NIGHT': case 'SETTLE':
          if (!showDone(s, stop.showId)) { SB.UI.go('night', { showId: stop.showId }); return 'wait'; }
          return 'go';
        case 'END_OF_WEEK': return 'end';
        default: return 'go';
      }
    }

    function after() { cardOpen = false; if (!alive) return; render(); if (running) schedule(delay()); }

    /** A decision: a note slapped on top of the page, its choices tear-off tabs with their costs (keys 1 to 4 pick). */
    function openDecision(dec) {
      var close, opts, chosen = false, box;
      if (!dec || cardOpen) return;
      cardOpen = true;
      opts = (dec.options || []).slice(0, 4);
      function choose(o) {
        var r;
        if (chosen || !o || o.enabled === false) return;
        chosen = true;
        close();
        r = act(function (x) { return SB.Week.decide(x, dec.id, o.id); });
        cardOpen = false;
        if (r && r.ok !== false) stageCards(r.records || []);
        if (r && r.stop && r.stop.kind !== 'DECISION' && running) { if (handleStop(r.stop) === 'wait') return; }
        after();
      }
      box = h('div', { class: 'mv-slap cc-slap cc-slap--decision sb-decision', role: 'group', tabindex: '-1', style: { '--hot': HOT }, aria: { live: 'assertive', label: dec.title || '' },
                       on: { keydown: function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length) { e.preventDefault(); choose(opts[n - 1]); } } } }, [
        h('span', { class: 'cc-hotmark cc-hotmark--big', aria: { hidden: 'true' }, text: '!!' }),
        dec.title ? h('h2', { class: 'mv-slap cc-slap-title' }, mk(String(dec.title).toUpperCase(), 24, { max: 380 })) : null,
        dec.body ? h('p', { class: 'mv-slap cc-slap-body', text: dec.body }) : null,
        tabsRow(opts.map(function (o) {
          return { id: o.id, label: o.label || '', cost: (o.costs || []).map(chipText).join(', '), likely: o.likely || null,
                   disabled: o.enabled === false, why: o.why || null, on: function () { choose(o); } };
        }))
      ]);
      close = SB.UI.card(box, { dismiss: false, label: dec.title || '' });
    }

    function openReply(stop) {
      var s = st(), m = safe(function () { return SB.Mail.message(s, stop.messageId); }, null), close;
      cardOpen = true;
      close = SB.UI.card(h('div', { class: 'mv-slap cc-slap', style: { '--hot': HOT } }, [
        h('h2', { class: 'mv-slap cc-slap-title' }, mk(L('replyTitle').toUpperCase(), 22)),
        m ? h('div', { class: 'mv-slap cc-slap-msg' }, C().MessageBody({ message: m })) : null,
        tabsRow([
          { label: L('answerNow'), on: function () { close(); cardOpen = false; SB.UI.go('inbox', { messageId: stop.messageId }); } },
          { label: L('later2'), on: function () { close(); } }
        ])
      ]), { label: L('replyTitle'), onClose: function () { if (cardOpen) after(); } });
    }

    function openNeedBy(stop) {
      var s = st(), a = null, close;
      safe(function () { (SB.Mail.waiting(s) || []).forEach(function (x) { if (x.id === stop.askId) a = x; }); }, null);
      cardOpen = true;
      function done(f) { close(); if (f) act(f); }
      close = SB.UI.card(h('div', { class: 'mv-slap cc-slap', style: { '--hot': HOT } }, [
        h('h2', { class: 'mv-slap cc-slap-title' }, mk(L('needByTitle').toUpperCase(), 22)),
        a ? h('p', { class: 'mv-slap cc-slap-body', text: (a.toName || '') + (a.what ? ': ' + a.what : '') }) : null,
        tabsRow([
          { label: L('keepWaiting'), on: function () { done(function (x) { return SB.Mail.setNeedBy(x, stop.askId, null); }); } },
          a && !a.chased ? { label: L('chase'), on: function () { done(function (x) { return SB.Mail.chase(x, stop.askId); }); } } : null,
          { label: L('moveOn'), on: function () { done(function (x) { return SB.Mail.withdraw(x, stop.askId); }); } }
        ].filter(Boolean))
      ]), { label: L('needByTitle'), onClose: function () { if (cardOpen) after(); } });
    }

    /** STAGE records get their note once (05-interface 3.1); the rest are jotted into the days. */
    function stageCards(recs) {
      recs.forEach(function (r) {
        var key, close;
        if (!r || r.t !== 'STAGE') return;
        key = (r.day || 0) + ':' + (r.stage || '') + ':' + (r.text || '');
        if (STAGES_SHOWN[key]) return;
        STAGES_SHOWN[key] = true;
        close = SB.UI.card(h('div', { class: 'mv-slap cc-slap cc-slap--stage', style: { '--hot': HOT } }, [
          pic(40, 36, K().heart(20, 18, 30, { seed: 'stg' }), 'cc-slap-doodle'),
          h('h2', { class: 'mv-slap cc-slap-title' }, mk(L('stageTitle').toUpperCase(), 22)),
          r.text ? h('p', { class: 'mv-slap cc-slap-body', text: r.text }) : null,
          r.opens && r.opens.length ? h('ul', { class: 'cc-loglines' }, r.opens.map(function (t) { return h('li', { text: t }); })) : null,
          tabsRow([{ label: L('close'), on: function () { close(); } }])
        ]), { label: L('stageTitle') });
      });
    }

    /* ---------------- wiring ---------------- */

    /* 'sb-play': resume and pause the play-out (the tape deck, js/ui/app.js); 'next' plays the night out in one go.
     * detail.by === 'player' is the player pausing it on the deck: then it waits for them. */
    offPlay = SB.UI.on(document, 'sb-play', function (e) {
      var cmd = e && e.detail && e.detail.cmd;
      if (cmd === 'resume') { if (!running) resume(); }
      else if (cmd === 'pause') { if (e.detail.by === 'player') userPaused = true; if (running) pause(false); }
      else if (cmd === 'next') { userPaused = false; playOut(); }
    });
    if (typeof window !== 'undefined' && window.addEventListener) {
      var rz = null, onRz = function () { if (rz) clearTimeout(rz); rz = setTimeout(function () { rz = null; if (alive && !hidden()) render(); }, 200); };
      window.addEventListener('resize', onRz);
      offResize = function () { window.removeEventListener('resize', onRz); };
    }

    render();
    (function onMount() {
      var s = st();
      if (!s || s.clock.phase !== 'PLAY') return;
      if (s.clock.stop && s.clock.stop.kind === 'DECISION') openDecision(s.clock.stop.decision);
    })();

    return {
      update: render,
      unmount: function () {
        alive = false; running = false;
        if (timer) { clearTimeout(timer); timer = null; }
        if (kickT) { clearTimeout(kickT); kickT = null; }
        if (offPlay) offPlay();
        if (offResize) offResize();
      }
    };
  }

  /* the calendar's paste-up hand, shared with the torn-off page (js/ui/screens/close.js loads after this file) */
  SB.UI.calKit = { svg: svg, pic: pic, mk: mk, hand: hand, sheet: sheet, ear: ear, strip: strip, tab: tab, tabsRow: tabsRow, boxArt: boxArt,
                   headArt: headArt, stampArt: stampArt, cityInk: cityInk, chipText: chipText, defsEl: defsEl, grainEl: grainEl, TONER: TONER };

  SB.UI.screen('week', { rail: 'week', title: 'ui.week.title', full: false, mount: mount });
})(SB);
