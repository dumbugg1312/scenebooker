/* Scene Booker — js/desk/closeup.js
 * SB.DeskCloseup: picking a thing up off the desk. A route opened from the desk is shown as a close-up framed as
 * its object (the phone, the notebook, the craft mat, the manila folder, the settings pad) over the dimmed desk. Escape, a
 * click on the desk around it, or "put it down" goes back to the desk route. Until each close-up is redrawn, the
 * frame hosts the existing screen for that system (SB.UI.screens), so the game stays playable inside it.
 * js/ui/app.js calls frame(main, route) from mount() for every non-full route while a game is running.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.closeup = {
    putDown: 'back to the desk',
    stressTitle: 'What is weighing on you',
    causes: 'wearing on you',
    easing: 'what helps',
    names: { phone: 'Phone', notebook: 'Notebook', tin: 'Cash envelope', drawer: 'Manila folder', mat: 'Craft mat', pad: 'Settings', paper: 'Paper' }
  };

  SB.module('DeskCloseup', function () {
    /* which of the desk's six things each route is held in (spec 15 section 14.1). The notebook is the hub (14.2): the
       shows, a show's page, DATES (and the old week route, which lands there), WHAT YOU KNOW and the week's close. The
       money route is the frame's cash envelope. Ratings is a full screen and has no close-up. The retired routes (bands,
       band, rooms, room, people, town, legacy, jacket) have no object. */
    var FRAME = { inbox: 'phone', feed: 'phone', shows: 'notebook', show: 'notebook', bill: 'notebook', notebook: 'notebook', week: 'notebook',
                  dates: 'notebook', close: 'notebook', flyerdesk: 'mat', files: 'drawer', settings: 'pad', money: 'tin' };
    var observer = null, lastKind = null;

    function K() { return SB.DeskKit; }
    function L(key, ctx) { return SB.text.label('ui.closeup.' + key, ctx); }
    function h(t, a, c) { return SB.UI.h(t, a, c); }
    function f(n) { return Math.round(n * 10) / 10; }
    function kindOf(route) { return FRAME[route] || 'paper'; }

    /* The object's body around an inner box of w by h (px), drawn with the kit. pad is the border the body takes. */
    var PAD = { phone: [0, 0, 0, 0], notebook: [18, 18, 18, 18], tin: [14, 14, 14, 14], drawer: [10, 26, 22, 26], mat: [30, 30, 30, 30],
                paper: [24, 24, 24, 24], pad: [40, 26, 26, 26] };

    /* The object's body around an inner box: a cut sheet of copy paper (or the phone's xeroxed cut-out) on the black
       table, a hard paste-up shadow, tape at the corners. pad is the border the body takes. */
    var STOCK = { phone: null, notebook: '#141413', tin: 'bone', drawer: 'manila', mat: 'olive', paper: 'white', pad: '#f2dc5d' };
    function body(kind, w, h, seed) {
      var k = K(), out = '', p = PAD[kind] || PAD.paper, iw = w - p[1] - p[3], ih = h - p[0] - p[2], ix = p[3], iy = p[0], inner = '', i, r = k.rng('cu' + seed);
      switch (kind) {
        case 'phone':
          /* the phone screen (js/ui/screens/inbox.js) draws its own xeroxed body at the size it is held, so it can put it through the copier */
          break;
        case 'tin':
          /* the cash envelope (money.js) is laid out on a patch of the black table: the close-up draws only the patch
             (a cutting mat's edge and registration marks), the screen pastes its paper things on it */
          inner = k.regmark(26, 26, 9, { stroke: '#3a3a37' }) + k.regmark(w - 26, 26, 9, { stroke: '#3a3a37' }) +
                  k.regmark(26, h - 26, 9, { stroke: '#3a3a37' }) + k.regmark(w - 26, h - 26, 9, { stroke: '#3a3a37' });
          out += k.paper(4, 4, w - 8, h - 8, { seed: seed, stock: '#101010', inner: inner, burn: 0, cut: 1.2, sop: 0.8 });
          break;
        case 'notebook':
          /* the composition book opened flat: its black marbled cover, flecks of white, the cloth spine down the middle;
             js/ui/screens/notebook.js lays the ruled pages on it */
          for (i = 0; i < 70; i++) inner += '<path d="M' + f(r.range(0, w)) + ' ' + f(r.range(0, h)) + 'l' + f(r.range(3, 14)) + ' ' + f(r.range(-4, 4)) + 'l' + f(r.range(-3, 3)) + ' ' + f(r.range(2, 8)) + 'Z" fill="#f4f2ea" fill-opacity="' + f(r.range(0.4, 0.95)) + '"/>';
          inner += '<path d="M' + f(w / 2 - 9) + ' 0H' + f(w / 2 + 9) + 'V' + f(h) + 'H' + f(w / 2 - 9) + 'Z" fill="#0b0b0b"/>' + k.dotsRect(w / 2 - 9, 0, 18, h, 2, { white: true, op: 0.35 });
          out += k.paper(4, 4, w - 8, h - 8, { seed: seed, stock: '#161615', inner: inner, burn: 0, cut: 1.6 });
          break;
        case 'drawer':
          /* a manila folder lying open: its back cover, the crease, a typed sheet's edge peeking; the typed tabs along
             its top are js/ui/screens/settings.js's own (they choose) */
          inner = '<path d="M0 ' + f(h * 0.5) + 'H' + f(w) + '" stroke="#a88f55" stroke-width="2" stroke-dasharray="2 5"/>' + k.dotsRect(0, 0, w, h, 1, { op: 0.35 });
          out += k.paper(8, 46, w - 16, h - 54, { seed: seed, stock: 'manila', inner: inner, burn: 0.6, cut: 1.6 });
          break;
        case 'pad':
          /* a sticky-note pad (the settings, user 2026-11-22): yellow sheets, the gummed strip along the top, the pad's
             edge showing the sheets under it */
          out += k.paper(14, 22, w - 20, h - 24, { seed: seed + 'u2', stock: '#d9c34a', burn: 0.3, cut: 1.2, sop: 0.5 });
          out += k.paper(10, 16, w - 20, h - 24, { seed: seed + 'u1', stock: '#e6cf52', burn: 0.3, cut: 1.2, sop: 0.4 });
          inner = '<rect x="0" y="0" width="' + f(w) + '" height="34" fill="#000" fill-opacity=".07"/>' + k.dotsRect(0, 0, w, h, 1, { op: 0.25 });
          out += k.paper(6, 10, w - 20, h - 24, { seed: seed, stock: '#f2dc5d', inner: inner, burn: 0.4, cut: 1.2 });
          break;
        case 'mat':
          for (i = 30; i < w; i += 30) inner += '<path d="M' + i + ' 0V' + f(h) + '" stroke="#9a9a5a" stroke-opacity=".4" stroke-width="1"/>';
          for (i = 30; i < h; i += 30) inner += '<path d="M0 ' + i + 'H' + f(w) + '" stroke="#9a9a5a" stroke-opacity=".4" stroke-width="1"/>';
          out += k.paper(6, 6, w - 12, h - 12, { seed: seed, stock: 'olive', inner: inner, burn: 0.4 });
          break;
        default:
          out += k.paper(8, 8, w - 16, h - 16, { seed: seed, stock: STOCK[kind] || 'white', inner: inner, cut: 2 });
      }
      if (kind !== 'phone' && kind !== 'tin' && kind !== 'notebook' && kind !== 'drawer') out += k.tape(28, 18, 80, 24, { seed: seed + 't1', rot: -32 }) + k.tape(w - 30, h - 18, 80, 24, { seed: seed + 't2', rot: -28 });
      /* drawn in phone units (--p): shown at that many --p whatever the window, like everything on the stage */
      return '<svg xmlns="http://www.w3.org/2000/svg" style="width:calc(var(--p, 1px) * ' + f(w + 10) + ');height:calc(var(--p, 1px) * ' + f(h + 12) + ')" viewBox="0 0 ' + f(w + 10) + ' ' + f(h + 12) + '" aria-hidden="true" focusable="false">' + k.defs() + out + '</svg>';
    }

    function cityInk() {
      var s = SB.UI.game ? SB.UI.game() : null, p = null;
      try { p = s ? SB.Cities.pack(s) : null; } catch (e) { p = null; }
      return K().ink(p && p.style && p.style.cityInks ? p.style.cityInks[0] : 'fireRed');
    }

    /* the body is drawn at the object's layout size in phone units (offsetWidth ignores the moves and the zoom the
       walkthrough's strip asks for), so it lines up with the page inside at every window size */
    function draw(obj, artEl, kind) {
      var k = SB.UI.unit ? SB.UI.unit() * 1.25 : 1, w = Math.round((obj.offsetWidth || 600 * k) / k), ht = Math.round((obj.offsetHeight || 500 * k) / k);
      if (artEl.getAttribute('data-size') === w + 'x' + ht) return;
      artEl.setAttribute('data-size', w + 'x' + ht);
      artEl.innerHTML = body(kind, w, ht, kind);
    }

    function putDown() { SB.UI.go('desk'); }

    /* Held on the stage (polish brief job 3): every close-up is laid out on the same 16:10 stage as the desk, sized in
       stage units and letterboxed (css/desk-scene.css). The phone leaves the stage's left column free, so the
       walkthrough's strip goes there instead of along the bottom (css/finish.css). */
    var COLUMN = { phone: 1 };

    /** frame(main, route): build the close-up for a route inside main; returns the element the screen mounts into. */
    function frame(main, route) {
      var kind = kindOf(route), p = PAD[kind] || PAD.paper, artEl, obj, inner, down, back;
      if (observer) { try { observer.disconnect(); } catch (e) { /* fine */ } observer = null; }
      var stage = h('div', { class: 'cu-stage' });
      back = h('div', { class: 'cu-back cu-back--staged' + (COLUMN[kind] ? ' cu-back--column' : ''), on: { mousedown: function (e) { if (e.target === back || e.target === stage) putDown(); } } });
      artEl = h('div', { class: 'cu-art', aria: { hidden: 'true' } });
      var mountAt = h('div', { class: 'cu-host' });   // screens may set their root's class, so they get a plain child
      inner = h('div', { class: 'cu-in' }, mountAt);
      down = h('button', { type: 'button', class: 'cu-down', aria: { label: L('putDown') }, html: K().tagSvg(L('putDown'), { size: 15 }), on: { click: putDown } });
      var still = lastKind === kind && typeof document !== 'undefined' && document.body && document.body.classList.contains('is-closeup');
      lastKind = kind;
      obj = h('section', { class: 'cu-obj cu--' + kind + (still ? ' is-held' : ''), role: 'region', aria: { label: L('names.' + kind) },
                           style: { '--cu-pt': 'calc(var(--p) * ' + p[0] + ')', '--cu-pr': 'calc(var(--p) * ' + p[1] + ')', '--cu-pb': 'calc(var(--p) * ' + p[2] + ')', '--cu-pl': 'calc(var(--p) * ' + p[3] + ')' } }, [artEl, inner, down]);
      if (still) back.classList.add('is-held'); else obj.classList.add('mv-slap');
      stage.appendChild(obj);
      back.appendChild(stage);
      main.appendChild(back);
      /* with a ResizeObserver the body is first drawn when it reports the object's size, once the page is laid out with the
         screen inside it: measuring it here, half built, laid the whole page out one extra time on every close-up */
      if (typeof ResizeObserver !== 'function') draw(obj, artEl, kind);
      /* anything held that scrolls gets the drawn scrollbar, never the browser's (js/ui/finish.js) */
      if (SB.Finish && SB.Finish.scrollbar) { try { SB.Finish.scrollbar(inner); } catch (e) { /* fine */ } }
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(function () { draw(obj, artEl, kind); });
        try { observer.observe(obj); } catch (e) { /* fine */ }
      }
      return mountAt;
    }

    /** stress(): the mug picked up: what is weighing on you (Stress.view) in a card shaped like a mug's note. */
    function stress() {
      var s = SB.UI.game(), v = null, C = SB.UI.C, close;
      try { v = SB.Stress.view(s); } catch (e) { v = null; }
      if (!v) return;
      function word(z) { try { return SB.text.label('ui.desk.zone.' + z); } catch (e) { return String(z).toLowerCase(); } }
      function item(c) { return h('li', null, [c.label, ' ', C && C.CostChip ? C.CostChip({ chip: { k: 'STRESS', v: c.d } }) : null]); }
      close = SB.UI.card(h('div', { class: 'cu-mug' }, [
        h('div', { class: 'cu-mug-art', aria: { hidden: 'true' }, html: '<svg viewBox="0 0 120 120" width="96" height="96"><circle cx="60" cy="60" r="50" fill="#f4f2ea" stroke="#141413" stroke-width="5"/><circle cx="60" cy="60" r="37" fill="#1a120c"/><path d="M40 52Q48 34 70 34Q50 42 40 52Z" fill="#f4f2ea" fill-opacity=".7"/></svg>' }),
        h('h2', { text: L('stressTitle') }),
        h('p', { class: 'cu-mug-zone', text: word(v.zone) + ' · ' + v.value }),
        v.effects ? h('p', { text: v.effects }) : null,
        v.causes && v.causes.length ? [h('h3', { text: L('causes') }), h('ul', null, v.causes.map(item))] : null,
        v.easing && v.easing.length ? [h('h3', { text: L('easing') }), h('ul', null, v.easing.map(item))] : null,
        h('button', { type: 'button', class: 'cu-down cu-down--inline', aria: { label: L('putDown') }, html: K().tagSvg(L('putDown'), { size: 15 }), on: { click: function () { close(); } } })
      ]), { label: L('stressTitle') });
    }

    return { frame: frame, stress: stress, kindOf: kindOf, putDown: putDown };
  });
})(SB);
