/* Scene Booker — js/desk/edit.js
 * A layout tool for the desk (user 2026-11-28: "give me a way to edit these things with transform controls, just so i can
 * show you what i want it to look like"). Off unless the address has ?deskedit in it; it touches no game state and
 * nothing is saved into a game.
 *
 * With it on, each of the six things on the desk gets a frame over it:
 *   drag the frame             move it
 *   the corner square (bottom right)   scale it, keeping its shape
 *   the side bars (right, bottom)      stretch it wider or taller (the drawing is redrawn to the new size)
 *   the round knob above it    turn it
 *   click a frame, then arrow keys nudge (Shift for 10), + and - scale, [ and ] turn
 * A panel in the corner shows the numbers for the one picked, and COPY puts the whole layout on the clipboard as text
 * to paste back into the chat. The layout is kept in this browser (localStorage) until RESET, so a reload keeps it.
 * It edits SB.Desk.LAYOUT ([centre x, centre y, zoom, degrees] in stage units, 1600 x 1000) and SB.Desk.BOX (each
 * drawing's own width and height) in place, then asks the desk to draw again.
 */
(function (SB) {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined' || !window.location) return;
  if (!/[?&]deskedit\b/.test(window.location.search || '')) return;

  var KEY = 'sb.deskedit.v1', W = 1600, H = 1000;
  var IDS = ['phone', 'notebook', 'paper', 'tonight', 'wall', 'drawer'];
  var NAME = { phone: 'phone', notebook: 'notebook', paper: 'craft mat', tonight: 'to-do', wall: 'flyer board', drawer: 'folder' };
  var orig = null, layer = null, panel = null, frames = {}, pick = null, drag = null, stageEl = null, redrawT = null;

  function D() { return SB.Desk; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function r3(n) { return Math.round(n * 1000) / 1000; }

  function snapshot() {
    var out = { layout: {}, box: {} };
    IDS.forEach(function (id) { out.layout[id] = D().LAYOUT[id].slice(); out.box[id] = [D().BOX[id][2], D().BOX[id][3]]; });
    return out;
  }
  function apply(snap) {
    IDS.forEach(function (id) {
      if (snap.layout && snap.layout[id]) { var l = snap.layout[id]; D().LAYOUT[id][0] = l[0]; D().LAYOUT[id][1] = l[1]; D().LAYOUT[id][2] = l[2]; D().LAYOUT[id][3] = l[3]; }
      if (snap.box && snap.box[id]) { D().BOX[id][2] = snap.box[id][0]; D().BOX[id][3] = snap.box[id][1]; }
    });
  }
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (e) { /* fine */ } }
  function load() { try { var t = window.localStorage.getItem(KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

  /* draw the desk again with the new numbers (a beat after the last change, since each redraw runs the copier) */
  function redraw(now) {
    if (redrawT) clearTimeout(redrawT);
    redrawT = setTimeout(function () {
      var g = SB.UI && SB.UI.game ? SB.UI.game() : null;
      if (g && D() && D().render) D().render(g, { closeup: !!(document.body && document.body.classList.contains('is-closeup')) });
      sync();
    }, now ? 0 : 120);
  }

  function css() {
    var st = document.createElement('style');
    st.textContent =
      '.dke-layer{position:absolute;inset:0;z-index:40;pointer-events:none}' +
      '.dke-f{position:absolute;pointer-events:auto;outline:2px dashed rgba(255,232,0,.85);outline-offset:0;cursor:move;background:rgba(255,232,0,.04)}' +
      '.dke-f.is-pick{outline:3px solid #ffe800;background:rgba(255,232,0,.09)}' +
      '.dke-f b{position:absolute;left:0;top:-22px;font:700 12px/1 monospace;color:#141413;background:#ffe800;padding:4px 6px;white-space:nowrap;pointer-events:none}' +
      '.dke-h{position:absolute;background:#ffe800;border:2px solid #141413;box-sizing:border-box}' +
      '.dke-se{width:18px;height:18px;right:-10px;bottom:-10px;cursor:nwse-resize}' +
      '.dke-e{width:10px;height:44px;right:-6px;top:50%;margin-top:-22px;cursor:ew-resize}' +
      '.dke-s{width:44px;height:10px;bottom:-6px;left:50%;margin-left:-22px;cursor:ns-resize}' +
      '.dke-r{width:18px;height:18px;border-radius:50%;left:50%;top:-46px;margin-left:-9px;cursor:grab}' +
      '.dke-r::after{content:"";position:absolute;left:6px;top:16px;width:2px;height:22px;background:#ffe800}' +
      '.dke-p{position:fixed;left:12px;bottom:12px;z-index:9999;background:#141413;color:#f4f2ea;border:2px solid #ffe800;font:12px/1.5 monospace;padding:10px 12px;min-width:250px}' +
      '.dke-p h4{margin:0 0 6px;font:700 13px/1 monospace;color:#ffe800;letter-spacing:.08em}' +
      '.dke-p button{font:700 12px monospace;margin:6px 6px 0 0;padding:6px 10px;background:#ffe800;color:#141413;border:0;cursor:pointer}' +
      '.dke-p button.dke-q{background:#f4f2ea}' +
      '.dke-p textarea{display:none;width:100%;height:150px;margin-top:8px;font:11px monospace;background:#f4f2ea;color:#141413}' +
      '.dke-p.is-out textarea{display:block}';
    document.head.appendChild(st);
  }

  function makePanel() {
    panel = document.createElement('div');
    panel.className = 'dke-p';
    panel.innerHTML = '<h4>DESK EDIT</h4><div class="dke-now">Click a thing to pick it.</div>' +
      '<div class="dke-help">Drag to move. Corner: scale. Side bars: stretch. Knob: turn.<br>Arrows nudge (Shift x10), + - scale, [ ] turn.</div>' +
      '<button type="button" data-a="copy">COPY LAYOUT</button><button type="button" class="dke-q" data-a="reset">RESET</button>' +
      '<textarea readonly></textarea>';
    panel.addEventListener('click', function (e) {
      var a = e.target && e.target.getAttribute ? e.target.getAttribute('data-a') : null;
      if (a === 'copy') copy();
      if (a === 'reset') { apply(orig); try { window.localStorage.removeItem(KEY); } catch (er) { /* fine */ } redraw(true); }
    });
    document.body.appendChild(panel);
  }

  function text() {
    var lines = ['desk layout (?deskedit), [centre x, centre y, zoom, degrees] and drawing w x h:'];
    IDS.forEach(function (id) {
      var l = D().LAYOUT[id], b = D().BOX[id];
      lines.push(id + ' (' + NAME[id] + '): [' + Math.round(l[0]) + ', ' + Math.round(l[1]) + ', ' + r3(l[2]) + ', ' + r1(l[3]) + ']  box ' + Math.round(b[2]) + ' x ' + Math.round(b[3]) +
                 '  (on screen ' + Math.round(b[2] * l[2]) + ' x ' + Math.round(b[3] * l[2]) + ')');
    });
    return lines.join('\n');
  }
  function copy() {
    var t = text(), ta = panel.querySelector('textarea');
    ta.value = t; panel.classList.add('is-out');
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t); } catch (e) { /* the box below has it */ }
    try { ta.focus(); ta.select(); } catch (e) { /* fine */ }
  }

  function showNow() {
    var el = panel && panel.querySelector('.dke-now'), l, b;
    if (!el) return;
    if (!pick) { el.textContent = 'Click a thing to pick it.'; return; }
    l = D().LAYOUT[pick]; b = D().BOX[pick];
    el.textContent = NAME[pick] + ': x ' + Math.round(l[0]) + '  y ' + Math.round(l[1]) + '  zoom ' + r3(l[2]) + '  turn ' + r1(l[3]) + '  size ' + Math.round(b[2] * l[2]) + ' x ' + Math.round(b[3] * l[2]);
  }

  /* each frame over its thing: the drawn box (no margin), centred where the thing lies, turned the same */
  function place(id) {
    var f = frames[id], l = D().LAYOUT[id], b = D().BOX[id], w = b[2] * l[2], h = b[3] * l[2];
    if (!f) return;
    f.style.left = ((l[0] - w / 2) / W * 100) + '%'; f.style.top = ((l[1] - h / 2) / H * 100) + '%';
    f.style.width = (w / W * 100) + '%'; f.style.height = (h / H * 100) + '%';
    f.style.transform = 'rotate(' + l[3] + 'deg)';
    f.classList.toggle('is-pick', pick === id);
  }
  /* while dragging, move the thing's own button too, so it follows the hand before the redraw */
  function follow(id) {
    var btn = stageEl && stageEl.querySelector('.dk-hit[data-obj="' + id + '"]'), l = D().LAYOUT[id], b = D().BOX[id], M = D().M, z = l[2], obj;
    if (!btn) return;
    btn.style.left = ((l[0] - (b[2] / 2 + M) * z) / W * 100) + '%'; btn.style.top = ((l[1] - (b[3] / 2 + M) * z) / H * 100) + '%';
    btn.style.width = ((b[2] + 2 * M) * z / W * 100) + '%'; btn.style.height = ((b[3] + 2 * M) * z / H * 100) + '%';
    obj = btn.querySelector('.dk-obj'); if (obj) obj.style.setProperty('--r', l[3] + 'deg');
  }

  function toStage(e) {
    var r = stageEl.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
  }

  function frame(id) {
    var f = document.createElement('div');
    f.className = 'dke-f'; f.setAttribute('data-id', id);
    f.innerHTML = '<b>' + NAME[id] + '</b><i class="dke-h dke-se" data-h="se"></i><i class="dke-h dke-e" data-h="e"></i><i class="dke-h dke-s" data-h="s"></i><i class="dke-h dke-r" data-h="r"></i>';
    f.addEventListener('pointerdown', function (e) {
      var p = toStage(e), l = D().LAYOUT[id], b = D().BOX[id];
      e.preventDefault(); e.stopPropagation();
      pick = id; IDS.forEach(place); showNow();
      drag = { id: id, how: (e.target && e.target.getAttribute('data-h')) || 'move', p0: p, l0: l.slice(), b0: [b[2], b[3]] };
      try { f.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
    });
    f.addEventListener('pointermove', function (e) {
      var p, d, l, b, a, dx, dy, lx, ly;
      if (!drag || drag.id !== id) return;
      p = toStage(e); d = drag; l = D().LAYOUT[id]; b = D().BOX[id];
      dx = p.x - d.l0[0]; dy = p.y - d.l0[1];
      a = -d.l0[3] * Math.PI / 180;                                    // into the thing's own turned axes
      lx = dx * Math.cos(a) - dy * Math.sin(a); ly = dx * Math.sin(a) + dy * Math.cos(a);
      if (d.how === 'move') { l[0] = d.l0[0] + (p.x - d.p0.x); l[1] = d.l0[1] + (p.y - d.p0.y); }
      else if (d.how === 'se') {
        var d0 = Math.hypot(d.p0.x - d.l0[0], d.p0.y - d.l0[1]) || 1;
        l[2] = Math.max(0.15, d.l0[2] * Math.hypot(dx, dy) / d0);
      }
      else if (d.how === 'e') b[2] = Math.max(60, Math.round(2 * Math.abs(lx) / d.l0[2]));
      else if (d.how === 's') b[3] = Math.max(60, Math.round(2 * Math.abs(ly) / d.l0[2]));
      else if (d.how === 'r') l[3] = Math.round((Math.atan2(dy, dx) * 180 / Math.PI + 90) * 2) / 2;
      place(id); showNow();
      if (d.how === 'move' || d.how === 'r' || d.how === 'se') follow(id);
    });
    function end() { if (!drag || drag.id !== id) return; drag = null; save(); redraw(); }
    f.addEventListener('pointerup', end);
    f.addEventListener('pointercancel', end);
    return f;
  }

  /* keep the layer on the desk's stage (the desk builds its stage when a game opens) */
  function sync() {
    var st = document.querySelector('#desk .dk-stage'), desk = document.getElementById('desk');
    if (panel) panel.style.display = st && desk && !desk.hidden ? '' : 'none';
    if (!st || !D()) return;
    if (st !== stageEl || !layer || !layer.parentNode) {
      stageEl = st; layer = document.createElement('div'); layer.className = 'dke-layer'; frames = {};
      IDS.forEach(function (id) { frames[id] = frame(id); layer.appendChild(frames[id]); });
      st.appendChild(layer);
    }
    if (!drag) IDS.forEach(place);
  }

  function key(e) {
    var l, b, step;
    if (!pick || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
    l = D().LAYOUT[pick]; b = D().BOX[pick]; step = e.shiftKey ? 10 : 1;
    if (e.key === 'ArrowLeft') l[0] -= step; else if (e.key === 'ArrowRight') l[0] += step;
    else if (e.key === 'ArrowUp') l[1] -= step; else if (e.key === 'ArrowDown') l[1] += step;
    else if (e.key === '+' || e.key === '=') l[2] = r3(l[2] * 1.02); else if (e.key === '-' || e.key === '_') l[2] = r3(l[2] / 1.02);
    else if (e.key === '[') l[3] -= 0.5; else if (e.key === ']') l[3] += 0.5;
    else if (e.key === 'Escape') { pick = null; IDS.forEach(place); showNow(); return; }
    else return;
    e.preventDefault(); e.stopPropagation();
    place(pick); follow(pick); showNow(); save(); redraw();
  }

  function start() {
    if (!SB.Desk || !SB.Desk.LAYOUT) { setTimeout(start, 200); return; }
    orig = snapshot();
    var kept = load();
    if (kept) apply(kept);
    css(); makePanel();
    window.addEventListener('keydown', key, true);
    setInterval(function () { if (!drag) sync(); }, 400);
    redraw(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(SB);
