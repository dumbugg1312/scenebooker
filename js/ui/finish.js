/* Scene Booker — js/ui/finish.js
 * SB.Finish: the boxed-game finish every screen shares (design polish brief, jobs 1, 3 and 5; the looks are in
 * css/finish.css). Safe in Node: with no document every call is a no-op.
 *
 *   SB.UI.unit()                 px in one stage unit (--u): the 16:10 stage is 1600 x 1000 units, letterboxed
 *   SB.Finish.stagger(els, from) number children for the 35ms stagger (--i)
 *   SB.Finish.move(el, name, o)  play one of the four moves ('slap', 'wipe', 'stamp', 'peel'); o.delay ms, o.done()
 *   SB.Finish.countUp(el, to, o) count a number up in three held frames; o.from, o.fmt(n), o.cue (a sound per frame)
 *   SB.Finish.scrollbar(el)      hide el's native scrollbar and draw the pencil-and-tape one beside it
 *   SB.Finish.leave(main, from, to) hand the outgoing close-up to its exit move (js/ui/app.js mount())
 *   SB.Finish.fontStyle(markup)  the shipped faces as an SVG <style>, for drawings the copier rasters (an SVG drawn as
 *                                an image cannot reach the page's fonts); SB.Finish.withFonts(svgDoc) puts it inside
 *   SB.Finish.res()              how finely to raster a canvas or copier picture (px per --p unit, times the screen's dpr)
 * Inside .pz (a finished screen): no context menu, no image drag, no text selection, except in text inputs.
 */
(function (SB) {
  'use strict';

  var W = typeof window !== 'undefined' ? window : null;
  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var FRAME = 83;                                    // one held frame: 12 a second

  /* the stage unit as the page has it (css/finish.css --u: the dynamic height, clear of a notch and the home bar), read off
     a probe once per window size; the plain window sum when there is no page yet */
  var probe = null, probeAt = '', probeU = 0;
  function unit() {
    var vw, vh, k, u;
    if (!W) return 1;
    vw = SB.viewport.w() || 1600; vh = SB.viewport.h() || 1000; k = vw + 'x' + vh;
    if (k === probeAt && probeU) return probeU;
    u = Math.min(vw / 1600, vh / 1000);
    if (D && D.body) {
      try {
        if (!probe) { probe = D.createElement('div'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'position:fixed;left:-9999px;top:0;height:0;visibility:hidden;pointer-events:none;width:calc(var(--u) * 1000)'; D.body.appendChild(probe); }
        /* trusted only near the plain sum: a notch or home bar takes a few percent at most, and a fake DOM (the tests)
           gives every box the same width */
        if (probe.offsetWidth > 0) { var pu = probe.getBoundingClientRect().width / 1000; if (pu > u * 0.7 && pu <= u * 1.01) u = pu; }
      } catch (e) { /* the plain sum */ }
    }
    probeAt = k; probeU = u;
    return u;
  }
  function reduced() {
    var r = D && D.documentElement, m;
    if (!r) return true;
    if (r.getAttribute('data-motion') === 'reduce') return true;
    if (r.getAttribute('data-motion') === 'full') return false;
    try { m = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { m = null; }
    return !!(m && m.matches);
  }
  function inPz(t) { return !!(t && t.closest && t.closest('.pz')); }
  function typing(t) {
    var tag = t && t.tagName ? String(t.tagName).toLowerCase() : '';
    return tag === 'input' || tag === 'textarea' || !!(t && t.isContentEditable);
  }
  function sfx(cue, o) { try { if (SB.Sfx && SB.Sfx.play) SB.Sfx.play(cue, o || {}); } catch (e) { /* fine */ } }

  /* ---------------- job 1: the browser's own tells ---------------- */
  if (D) {
    ['contextmenu', 'dragstart', 'selectstart'].forEach(function (ev) {
      D.addEventListener(ev, function (e) { if (inPz(e.target) && !typing(e.target)) e.preventDefault(); }, true);
    });
  }

  /* ---------------- small screens (2026-11-30): a phone held sideways ----------------
     <html class="sb-small"> on a touch screen whose short side is 520px or less, or with ?small in the address (to check
     on a desktop). css/finish.css gives type a floor there, and each screen's own sheet fits itself under html.sb-small. */
  function small() {
    var q = false, vw, vh;
    try { if (/[?&]small\b/.test((W && W.location && W.location.search) || '')) return true; } catch (e) { /* fine */ }
    try { q = !!(W.matchMedia && W.matchMedia('(pointer: coarse)').matches); } catch (e) { q = false; }
    vw = SB.viewport.w() || 1600; vh = SB.viewport.h() || 1000;
    return q && Math.min(vw, vh) <= 520;
  }
  function markSmall() { if (D && D.documentElement) D.documentElement.classList.toggle('sb-small', small()); }
  if (D && W) {
    markSmall();
    /* only a real resize: story.js sends a synthetic one when its strip changes height, and dropping the cached size
       for that would force a whole-page layout on a phone (the perf pass, 2026-11-30) */
    W.addEventListener('resize', function (e) { if (e && e.isTrusted === false) return; SB.viewport.drop(); markSmall(); });
    W.addEventListener('orientationchange', function () { SB.viewport.drop(); markSmall(); });
  }

  /* ---------------- job 5: the moves ---------------- */
  function stagger(els, from) {
    (els || []).forEach(function (el, i) { if (el && el.style && el.style.setProperty) el.style.setProperty('--i', String((from || 0) + i)); });
    return els;
  }
  var DUR = { slap: 250, wipe: 250, 'wipe-out': 250, stamp: 333, peel: 250 };
  function move(el, name, o) {
    o = o || {};
    if (!el || !el.classList) return el;
    if (o.delay) el.style.setProperty('--mv-d', o.delay + 'ms');
    /* start it again if it was already playing; only then is the reflow needed (a forced layout per call during a
       screen's mount costs a whole-page layout each time) */
    if (el.classList.contains('mv-' + name)) { el.classList.remove('mv-' + name); void el.offsetWidth; }
    el.classList.add('mv-' + name);
    if (o.cue) setTimeout(function () { sfx(o.cue, o.cueOpts); }, reduced() ? 0 : (o.delay || 0) + (o.cueAt || 0));
    if (o.done) setTimeout(o.done, reduced() ? 0 : (o.delay || 0) + (DUR[name] || 250));
    return el;
  }
  /* count a number up: from, then two in-between values, then the number, one held frame each */
  function countUp(el, to, o) {
    o = o || {};
    var from = o.from || 0, fmt = o.fmt || function (n) { return String(n); }, frames = [], i, n, t0 = o.delay || 0;
    if (!el) return;
    if (reduced() || to === from) { el.textContent = fmt(to); return; }
    for (i = 0; i <= 3; i++) {
      n = Math.round(from + (to - from) * i / 3);
      if (!frames.length || frames[frames.length - 1] !== n) frames.push(n);
    }
    el.textContent = fmt(frames[0]);
    frames.slice(1).forEach(function (v, k) {
      setTimeout(function () { el.textContent = fmt(v); if (o.cue) sfx(o.cue, o.cueOpts); }, t0 + (k + 1) * FRAME);
    });
  }

  /* ---------------- job 1: a drawn scrollbar ---------------- */
  /* Bars are put right together, once a frame: every box is measured first, then every bar is moved. Measuring one box
     right after moving another bar makes the browser lay the whole page out again, once per bar (slow on a phone). */
  var pending = [], flushQ = 0, shared = null;
  function flush() {
    var list = pending, ms;
    flushQ = 0; pending = [];
    ms = list.map(function (b) { try { return b.measure(); } catch (e) { return null; } });
    list.forEach(function (b, i) { try { b.apply(ms[i]); } catch (e) { /* fine */ } });
  }
  function queue(b) {
    if (pending.indexOf(b) < 0) pending.push(b);
    if (!flushQ) flushQ = W && W.requestAnimationFrame ? W.requestAnimationFrame(flush) : setTimeout(flush, 16);
  }
  function observer() {
    if (shared === null) shared = typeof ResizeObserver === 'function' ? new ResizeObserver(function (entries) {
      entries.forEach(function (en) { var b = en.target && en.target._pzBarOf; if (b) queue(b); });
    }) : false;
    return shared || null;
  }
  function scrollbar(el) {
    var bar, thumb, drag = null, ro = observer(), me, bw = 0, watched = [];
    if (!D || !el || !el.parentNode) return null;
    if (el._pzBar) { el._pzBar.place(); return el._pzBar; }   // already has one: just put it right
    el.classList.add('pz-scroll');
    thumb = D.createElement('div'); thumb.className = 'pz-sb-thumb';
    bar = D.createElement('div'); bar.className = 'pz-sb'; bar.setAttribute('aria-hidden', 'true'); bar.appendChild(thumb);
    el.parentNode.insertBefore(bar, el.nextSibling);
    function unwatch() { if (ro) watched.forEach(function (t) { try { ro.unobserve(t); } catch (e) { /* fine */ } if (t._pzBarOf === me) t._pzBarOf = null; }); watched = []; }
    /* the reads: nothing is written here */
    function measure() {
      if (!bar.isConnected) return null;
      var sh = el.scrollHeight, ch = el.clientHeight, cs = getComputedStyle(el);
      /* only a box that really scrolls gets a bar: a card set to overflow: visible can run a few px long without one,
         and a card squeezed by less than its bottom padding still shows every word, so it gets none either */
      if (!(sh > ch + (parseFloat(cs.paddingBottom) || 0) + 2) || !/(auto|scroll)/.test(cs.overflowY)) return { hide: true };
      if (!bw && !bar.hidden) bw = bar.offsetWidth;
      return { sh: sh, ch: ch, top: el.offsetTop, right: el.offsetLeft + el.offsetWidth, st: el.scrollTop, u: unit() };
    }
    /* the writes */
    function apply(m) {
      var th, max, y;
      if (!bar.isConnected) { unwatch(); return; }
      if (!m) return;
      bar.hidden = !!m.hide;
      if (m.hide) return;
      if (!bw) bw = bar.offsetWidth;                          // first time shown: its width from the stylesheet
      bar.style.top = m.top + 'px'; bar.style.height = m.ch + 'px';
      bar.style.left = (m.right - bw) + 'px';
      th = Math.max(m.ch * m.ch / m.sh, m.u * 44);
      max = m.ch - th; y = m.sh - m.ch > 0 ? m.st / (m.sh - m.ch) * max : 0;
      thumb.style.height = th + 'px'; thumb.style.top = y + 'px';
    }
    function now() { apply(measure()); }
    me = { place: function () { queue(me); }, measure: measure, apply: apply };
    el.addEventListener('scroll', now, { passive: true });
    if (ro) { try { el._pzBarOf = me; ro.observe(el); watched.push(el); if (el.firstElementChild) { el.firstElementChild._pzBarOf = me; ro.observe(el.firstElementChild); watched.push(el.firstElementChild); } } catch (e) { /* fine */ } }
    thumb.addEventListener('pointerdown', function (e) {
      drag = { y: e.clientY, s: el.scrollTop }; bar.classList.add('is-dragging');
      try { thumb.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      e.preventDefault(); e.stopPropagation();
    });
    thumb.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var ch = el.clientHeight, sh = el.scrollHeight, th = thumb.offsetHeight;
      el.scrollTop = drag.s + (e.clientY - drag.y) * (sh - ch) / Math.max(1, ch - th);
    });
    function end() { drag = null; bar.classList.remove('is-dragging'); }
    thumb.addEventListener('pointerup', end); thumb.addEventListener('pointercancel', end);
    bar.addEventListener('pointerdown', function (e) {                    // a click on the line: a page that way
      if (e.target !== bar) return;
      var r = thumb.getBoundingClientRect();
      el.scrollBy({ top: (e.clientY < r.top ? -1 : 1) * el.clientHeight * 0.85, behavior: reduced() ? 'auto' : 'smooth' });
      sfx('slide', { gain: -8, el: bar, gap: 120 });
    });
    queue(me);
    setTimeout(me.place, 60); setTimeout(me.place, 400);
    el._pzBar = me;
    return me;
  }

  /* any box in the game that really scrolls up and down and has no drawn bar yet gets one; the browser's own bars are
     hidden game-wide in css/finish.css. Looked for after the page changes, at most a few times a second. All the boxes
     are read first, then the bars are added (adding one between reads would lay the page out again for each box). */
  var sweepT = null;
  function sweep() {
    sweepT = null;
    var root = D && D.querySelector('main') || (D && D.body), els, i, el, found = [];
    if (!root) return;
    els = root.querySelectorAll('*');
    for (i = 0; i < els.length; i++) {
      el = els[i];
      if (el._pzBar || el.scrollHeight <= el.clientHeight + 2 || !el.clientHeight) continue;
      if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY)) continue;
      found.push(el);
    }
    found.forEach(function (x) { try { scrollbar(x); } catch (e) { /* fine */ } });
  }
  function soon() { if (!sweepT) sweepT = setTimeout(sweep, 250); }
  if (D && W && typeof MutationObserver === 'function') {
    var go = function () {
      try { new MutationObserver(soon).observe(D.body, { childList: true, subtree: true }); } catch (e) { /* fine */ }
      W.addEventListener('resize', soon);
      soon();
    };
    if (D.body) go(); else D.addEventListener('DOMContentLoaded', go);
  }

  /* ---------------- marks on body for what is open ---------------- */
  /* body.has-phone / has-fd / has-column say the phone close-up, the flyer desk or a column close-up is on the page (a
     close-up leaving in the ghost layer still counts). The stylesheets read these instead of body:has(...): a body:has rule
     makes the browser style the whole page again after any change anywhere under body, many times a second on a phone. */
  var HAS = [['.cu--phone', 'has-phone'], ['.sb-fd', 'has-fd'], ['.cu-back--column', 'has-column']];
  function marks() {
    var b = D && D.body;
    if (!b) return;
    HAS.forEach(function (x) { var on = !!D.querySelector(x[0]); if (b.classList.contains(x[1]) !== on) b.classList.toggle(x[1], on); });
  }
  if (D && typeof MutationObserver === 'function') {
    var markGo = function () { try { new MutationObserver(marks).observe(D.body, { childList: true, subtree: true }); } catch (e) { /* fine */ } marks(); };
    if (D.body) markGo(); else D.addEventListener('DOMContentLoaded', markGo);
  }

  /* ---------------- job 5: every screen leaves with a move ---------------- */
  /* the outgoing screen is moved, as it is, into a ghost layer over the incoming one and plays its exit there: a
     close-up peels off its stage while the dim lifts; a full screen (.sb-stage) plays the move its data-mv-exit names
     ('peel' unless it says 'wipe'). Nothing to do for the desk itself, which stays put under everything. */
  function leave(main, from, to) {
    var back, ghost, obj, full;
    if (!D || !main || !main.querySelector || from === to || reduced()) return;
    back = main.querySelector('.cu-back--staged');
    full = back ? null : main.querySelector(':scope > .sb-stage');
    if (!back && !full) return;
    ghost = D.createElement('div'); ghost.className = 'pz-ghost' + (full ? ' pz-ghost--full' : ''); ghost.setAttribute('aria-hidden', 'true');
    try { ghost.inert = true; } catch (e) { /* fine */ }
    while (main.firstChild) ghost.appendChild(main.firstChild);
    D.body.appendChild(ghost);
    if (full) {
      obj = full;
      function goneFull() { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }
      obj.addEventListener('animationend', function (e) { if (e.target === obj) goneFull(); });
      move(obj, obj.getAttribute('data-mv-exit') === 'wipe' ? 'wipe-out' : 'peel');
      setTimeout(goneFull, 2000);
      return;
    }
    back.classList.add('is-leaving');
    obj = back.querySelector('.cu-obj');
    function gone() { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }
    if (obj) {
      obj.classList.remove('mv-slap');
      obj.addEventListener('animationend', function (e) { if (e.target === obj) gone(); });
      move(obj, 'peel');
    }
    setTimeout(gone, obj ? 2000 : 0);                // in case the peel never reports its end
  }

  /* ---------------- job 2: the fonts, for drawings rastered by the copier ---------------- */
  var FONTS = { type: ['SB Type', 'special-elite.woff2'], gothic: ['SB Gothic', 'anton.woff2'], mono: ['SB Mono', 'plex-mono-bold.woff2'] }, DATA = {};
  function loadFonts() {
    /* canvases draw with whatever face is loaded when they draw: load all three now */
    try { if (D.fonts && D.fonts.load) ['SB Type', 'SB Gothic', 'SB Mono'].forEach(function (f) { D.fonts.load("1em '" + f + "'"); }); } catch (e) { /* fine */ }
    if (!W || typeof fetch !== 'function' || typeof FileReader === 'undefined') return;
    Object.keys(FONTS).forEach(function (k) {
      fetch('assets/fonts/' + FONTS[k][1]).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b) return;
        var fr = new FileReader();
        fr.onload = function () { DATA[k] = String(fr.result).replace(/^data:[^;,]*/, 'data:font/woff2'); };
        fr.readAsDataURL(b);
      }).catch(function () { /* the drawing keeps its fallback face */ });
    });
  }
  /* the kit's typewriter and its heavy ransom letters, drawn with the shipped faces */
  function fontStyle(markup) {
    var m = String(markup || ''), css = '', rules = '';
    if (m.indexOf('<text') < 0) return '';
    if (DATA.type && /Courier|SB Type/.test(m)) { css += "@font-face{font-family:'SB Type';src:url(" + DATA.type + ")}"; rules += "text[font-family*='Courier']{font-family:'SB Type';font-weight:400}"; }
    if (DATA.gothic && /Impact|Arial Black|SB Gothic/.test(m)) { css += "@font-face{font-family:'SB Gothic';src:url(" + DATA.gothic + ")}"; rules += "text[font-family^='Impact'],text[font-family*='Arial Black']{font-family:'SB Gothic';font-weight:400}"; }
    if (DATA.mono && /SB Mono|ui-monospace|Menlo/.test(m)) { css += "@font-face{font-family:'SB Mono';src:url(" + DATA.mono + ")}"; rules += "text[font-family*='ui-monospace'],text[font-family*='Menlo']{font-family:'SB Mono'}"; }
    return css || rules ? '<style>' + css + rules + '</style>' : '';
  }
  if (D) { if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', loadFonts); else loadFonts(); }

  /* how finely a canvas or the copier must raster a drawing that is w --p wide on screen to stay sharp at this size */
  function res() { return Math.max(1, Math.min(4, Math.round(unit() * 1.25 * ((W && W.devicePixelRatio) || 1) * 4) / 4)); }
  /* an SVG document with the shipped faces inside it, ready to be drawn as an image (Blob URL / img) */
  function withFonts(svg) { var st = fontStyle(svg), i = String(svg).indexOf('>'); return st && i > 0 ? svg.slice(0, i + 1) + st + svg.slice(i + 1) : svg; }

  SB.Finish = { stagger: stagger, move: move, countUp: countUp, scrollbar: scrollbar, leave: leave, fontStyle: fontStyle, withFonts: withFonts, res: res,
                reduced: reduced, unit: unit, FRAME: FRAME };
  if (SB.UI) SB.UI.unit = unit;
})(SB);
