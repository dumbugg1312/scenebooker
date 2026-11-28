/* Scene Booker — js/ui/frame.js
 * SB.Frame: the screen's fixed frame while a game is played (user 2026-11-24: "the top left should be stress and cred,
 * the bottom left should always be advice/just in time information, the bottom center should be the clock piece, the
 * bottom right should be the cash envelope ... and then the top right should be the mixtape. these should all be well
 * balanced to create a type of structure to the screen"). The looks are in css/frame.css.
 *
 *   top left      stress and cred, two label-maker strips with five cells each (built here)
 *   top centre    the desk's shortcuts (js/desk/scene.js topBar, placed by css/desk-scene.css)
 *   top right     the mixtape (js/ui/musicbar.js, at-tr whenever the frame is up)
 *   bottom left   the walkthrough's strip / the standing NEXT reminder (js/ui/story.js .sy-strip)
 *   bottom centre the night clock (js/ui/nightclock.js .nc)
 *   bottom right  the cash envelope on two plain envelopes, the desk's own drawing (SB.Desk.art('tin', true)) through the copier
 *
 * body.sb-framed is on while the frame is up: on every game screen, not on the way in (start, city, tune), not on the
 * night itself and not under a cutscene. Everything in the middle (the desk, every close-up) fits between the bands.
 * Safe in Node: with no document nothing is built.
 */
(function (SB) {
  'use strict';

  var D = typeof document !== 'undefined' && document && document.addEventListener ? document : null;
  var W = typeof window !== 'undefined' ? window : null;
  var OFF = { start: 1, city: 1, tune: 1, night: 1, ratings: 1 };

  SB.Content.ui.frame = {
    group: 'How you are doing',
    stress: 'STRESS', cred: 'CRED',
    stressHead: 'Stress: {n} of 100, {zone}',
    stressSay: '{n}/100, {zone}. Rest lowers it.',
    credSay: '{n}/100. Shows and going out raise it.',
    credHead: 'Cred: {n} of 100',
    cash: 'Money'
  };

  var root = null, you = null, meters = null, cash = null, cashCv = null, cashState = null, cashKey = '', cashGen = 0, timer = null;

  function L(k, ctx) { return SB.text.label('ui.frame.' + k, ctx); }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function h(tag, a, kids) { return SB.UI.h(tag, a, kids); }

  function meter(cls, key) {
    var cells = [0, 1, 2, 3, 4].map(function () { return h('i', { class: 'fr-cell' }); }),
        say = h('span', { class: 'fr-say', aria: { hidden: 'true' } }),
        el = h('span', { class: 'fr-meter ' + cls, role: 'img', tabindex: '0' }, [h('span', { class: 'fr-meter-k', text: L(key) }), h('span', { class: 'fr-bar', aria: { hidden: 'true' } }, cells), say]);
    return { el: el, cells: cells, say: say };
  }
  /* the card juts out to the right on hover or focus and says, beside each bar, where you stand and what moves it
     (user 2026-11-24): the line is the meter's own, so no tooltip on top of it */
  function fill(m, n, head, tip, hot) {
    /* each cell is 20 points, filled as far as the number reaches: 5 is a quarter of the first cell, not a whole one */
    m.cells.forEach(function (c, i) { var f = Math.max(0, Math.min(1, (n - i * 20) / 20)); c.style.setProperty('--f', String(Math.round(f * 100) / 100)); });
    m.el.classList.toggle('is-hot', !!hot);
    if (m.el.getAttribute('aria-label') !== head + '. ' + tip) m.el.setAttribute('aria-label', head + '. ' + tip);
    if (m.say.textContent !== tip) m.say.textContent = tip;
  }

  function build() {
    meters = { stress: meter('is-stress', 'stress'), cred: meter('is-cred', 'cred') };
    /* one taped card, the same height as the mixtape across the top: stress over cred */
    you = h('div', { class: 'fr-you', role: 'group', aria: { label: L('group') } }, [meters.stress.el, meters.cred.el]);
    cashCv = h('canvas', { class: 'fr-cash-cv', aria: { hidden: 'true' } });
    cashState = h('span', { class: 'fr-cash-state', aria: { hidden: 'true' } });
    /* the cash envelope on top of two plain ones, drawn the desk's way (SB.Desk.art('tin', true)):
       the bottom right is as wide as the advice strip on the left */
    cash = h('button', { type: 'button', class: 'fr-cash', data: { fk: 'frame-cash' }, aria: { label: L('cash') },
                         on: { click: function () { var a = safe(function () { return SB.Desk.art('tin'); }, null); SB.UI.go((a && a.route) || 'money', (a && a.params) || {}); } } },
                 [cashCv, cashState]);
    root = h('div', { class: 'fr', id: 'sb-frame' }, [you, cash]);
    D.body.appendChild(root);
  }

  /* the envelope: the desk's drawing (an SVG) on a canvas, put through the copier like everything on the desk */
  function drawCash(a) {
    var gen, url, im, s, cw, ch;
    if (!a || a.key === cashKey || typeof Image === 'undefined' || typeof Blob === 'undefined' || !URL.createObjectURL) return;
    cashKey = a.key; gen = ++cashGen;
    s = Math.min(2, (W && W.devicePixelRatio) || 1) * Math.max(0.5, ((SB.UI.unit && SB.UI.unit()) || 1));
    cw = Math.max(2, Math.round(a.w * s)); ch = Math.max(2, Math.round(a.h * s));
    try { url = URL.createObjectURL(new Blob([SB.Finish && SB.Finish.withFonts ? SB.Finish.withFonts(a.svg) : a.svg], { type: 'image/svg+xml' })); } catch (e) { return; }
    im = new Image();
    im.onload = function () {
      var c;
      try {
        if (gen !== cashGen) return;
        cashCv.width = cw; cashCv.height = ch;
        c = cashCv.getContext('2d');
        c.clearRect(0, 0, cw, ch);
        c.drawImage(im, 0, 0, cw, ch);
        if (SB.DeskKit && SB.DeskKit.photocopy) SB.DeskKit.photocopy(c, cw, ch, 'frame-cash', { px: s * 0.5, streaks: 2 });
        cash.classList.add('is-drawn');
      } catch (e) { /* a page opened from a file cannot read its canvas back */ }
      finally { URL.revokeObjectURL(url); }
    };
    im.onerror = function () { URL.revokeObjectURL(url); };
    im.src = url;
  }

  function update() {
    var s, r, on, st, a, z;
    if (!D || !D.body) return;
    s = safe(function () { return SB.UI.game(); }, null);
    r = safe(function () { return SB.UI.route(); }, '') || '';
    on = !!s && !OFF[r] && !safe(function () { return SB.Cutscene.playing(); }, false);
    D.body.classList.toggle('sb-framed', on);
    if (!root && on) build();
    if (!root) return;
    root.hidden = !on;
    if (!on) return;
    st = safe(function () { return SB.Game.strip(s); }, null);
    if (st) {
      z = st.stress && st.stress.zone || 'STEADY';
      fill(meters.stress, (st.stress && st.stress.value) || 0,
           L('stressHead', { n: (st.stress && st.stress.value) || 0, zone: safe(function () { return SB.text.label('ui.desk.zone.' + z); }, z.toLowerCase()) }),
           L('stressSay', { n: (st.stress && st.stress.value) || 0, zone: safe(function () { return SB.text.label('ui.desk.zone.' + z); }, z.toLowerCase()) }),
           z !== 'STEADY' && z !== 'STRETCHED');
      fill(meters.cred, st.name || 0, L('credHead', { n: st.name || 0 }), L('credSay', { n: st.name || 0 }), false);
    }
    a = safe(function () { return SB.Desk.art('tin', true); }, null);
    if (a) {
      drawCash(a);
      if (cash.getAttribute('aria-label') !== a.name + (a.tag ? ': ' + a.tag : '')) cash.setAttribute('aria-label', a.name + (a.tag ? ': ' + a.tag : ''));
      cash.classList.toggle('is-hot', !!a.hot);
      cashState.textContent = a.hot ? (a.state || '') : '';
      cashState.hidden = !(a.hot && a.state);
    }
  }

  if (D) {
    /* cheap: a few reads and only changed text written, so it simply keeps up with every screen and every press */
    var start = function () { if (!timer && typeof setInterval === 'function') timer = setInterval(update, 400); update(); };
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
    if (typeof setTimeout === 'function') {
      if (W && W.addEventListener) W.addEventListener('hashchange', function () { setTimeout(update, 0); });
      D.addEventListener('click', function () { setTimeout(update, 0); }, true);
    }
  }

  SB.Frame = { update: update };
})(SB);
