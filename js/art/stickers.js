/* Scene Booker: js/art/stickers.js (ART)
 * SB.Stickers: a band's sticker, the way a band really makes them: a photocopied photo on coloured copy paper with
 * the name across it, a white screen print on black vinyl, a sharpie name on a HELLO tag or a mailing label, a
 * two-colour bumper sticker, the logo die-cut on its own, an oval with the name round a photo, a ransom paste-up,
 * a one-ink print on fluorescent stock. Every choice is seeded from the band's id (the same band, the same sticker,
 * everywhere), weighted by its genre family. People only ever come from the kit cut-outs (SB.Cutouts): never drawn.
 *
 * SB.Stickers.make(band, { w, h, onload }) -> <canvas> w by h CSS px (drawn at 2x). band: { id, name, genre }.
 *   A sticker whose photo is not in yet is drawn without it and onload() is called once the photo lands.
 * SB.Stickers.plan(band) -> { format, ... } the seeded choices.
 * SB.Stickers.preload(bands, cb) loads every photo those bands' stickers use, then cb().
 * SB.Stickers.formats: the format names.
 */
SB.module('Stickers', function (SB) {
  'use strict';

  var TAU = Math.PI * 2, TONER = '#141312', BONE = '#EFE9D8', WHITE = '#F6F3EA', BLACK = '#161514';
  var STOCK = ['#F4F1E8', '#ECD668', '#F0B2C0', '#B4CDE4', '#C0DCA4', '#F1A98A', '#C8BAE2', '#EBBA4E'];
  var FLUOR = ['#FF5DB8', '#FF7A3A', '#F2EE3C', '#79F25E', '#FF4F4F'];
  var INK = ['#D9352A', '#2B4BB0', '#0F7C82', '#FF48B0', '#FF6C2F', '#6B6B2E', '#8E2C22'];
  var ON_BLACK = [BONE, BONE, '#FF5DB8', '#F2EE3C', '#79F25E', '#E8C547', '#FF4F4F'];

  var FORMATS = ['photo', 'vinyl', 'hello', 'label', 'bumper', 'diecut', 'oval', 'ransom', 'fluor'];
  var WEIGHTS = {
    FAST:    { photo: 5, vinyl: 4, label: 2, bumper: 1, diecut: 2, oval: 1, ransom: 1, fluor: 3, hello: 1 },
    CRUST:   { photo: 5, vinyl: 5, label: 2, bumper: 0, diecut: 1, oval: 1, ransom: 1, fluor: 1, hello: 0 },
    METAL:   { photo: 3, vinyl: 6, label: 1, bumper: 0, diecut: 4, oval: 1, ransom: 0, fluor: 1, hello: 0 },
    MELODIC: { photo: 3, vinyl: 1, label: 1, bumper: 4, diecut: 3, oval: 3, ransom: 1, fluor: 3, hello: 2 },
    PARTY:   { photo: 3, vinyl: 1, label: 1, bumper: 5, diecut: 2, oval: 2, ransom: 2, fluor: 4, hello: 3 },
    EMO:     { photo: 4, vinyl: 1, label: 3, bumper: 1, diecut: 1, oval: 4, ransom: 1, fluor: 1, hello: 3 },
    GARAGE:  { photo: 4, vinyl: 2, label: 3, bumper: 3, diecut: 2, oval: 1, ransom: 3, fluor: 2, hello: 2 },
    ART:     { photo: 3, vinyl: 2, label: 2, bumper: 1, diecut: 2, oval: 2, ransom: 4, fluor: 2, hello: 1 }
  };
  /* what kind of photo a band in that family puts on its sticker (cut-out roles) */
  var PICS = {
    FAST: ['diver', 'crowd', 'singer', 'cop', 'line'], CRUST: ['crowd', 'cop', 'road', 'back', 'odd', 'asleep'],
    METAL: ['singer', 'guitar', 'odd', 'bass'], MELODIC: ['band', 'kids', 'van', 'singguitar', 'sitting'],
    PARTY: ['diver', 'crowd', 'kids', 'car', 'older'], EMO: ['singer', 'sitting', 'asleep', 'house', 'singguitar'],
    GARAGE: ['guitar', 'car', 'van', 'amp', 'bass'], ART: ['odd', 'machine', 'cassette', 'storefront', 'adult']
  };
  var NAME_T = {
    FAST: ['block', 'stencil', 'gothic', 'spike'], CRUST: ['stencil', 'block', 'drip', 'spike'], METAL: ['spike', 'drip', 'spike', 'block'],
    MELODIC: ['bubble', 'gothic', 'marker', 'type'], PARTY: ['bubble', 'marker', 'gothic', 'drip'], EMO: ['type', 'marker', 'mono', 'gothic'],
    GARAGE: ['marker', 'block', 'drip', 'gothic'], ART: ['mono', 'type', 'gothic', 'stencil']
  };
  /* the small second line some stickers carry */
  var LINES = {
    FAST: ['gulf coast hardcore', 'fast / loud / local', 'no rest', 'live and loud'], CRUST: ['d-beat raw punk', 'no gods no bosses', 'stay crusty'],
    METAL: ['heavy as hell', 'doom from the swamp'], MELODIC: ['new tape out now', 'pop punk forever'], PARTY: ['party all night', 'loud and dumb'],
    EMO: ['songs about leaving', 'new tape out now'], GARAGE: ['rock and roll', 'loud guitars'], ART: ['noise / tapes / art', 'local weirdos']
  };
  var BUMPER = ['HONK IF YOU SAW {N}', 'I SURVIVED {N}', '{N} RUINED MY WEEKEND', 'MY OTHER BAND IS {N}', 'I BRAKE FOR {N}', '{N} FOR PRESIDENT'];

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function rgb(hex) { var n = parseInt(String(hex).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lum(hex) { var c = rgb(hex); return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function fam(b) { return (SB.Enums && SB.Enums.GENRE_FAMILY && SB.Enums.GENRE_FAMILY[b.genre]) || 'ART'; }
  function weighted(r, t) { var k = Object.keys(t); return r.weighted(k, k.map(function (x) { return t[x]; })) || k[0]; }

  /* ---------------- photos ---------------- */

  var IMG = {};
  function cuts() { return SB.Cutouts || []; }
  function cutById(id) { var l = cuts(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function load(id, cb) {
    var k = cutById(id); if (!k) { if (cb) cb(); return; }
    var e = IMG[id];
    if (e) { if (e.state === 'loading') { if (cb) e.cbs.push(cb); } else if (cb) cb(); return; }
    e = IMG[id] = { img: new Image(), state: 'loading', cbs: cb ? [cb] : [] };
    function settle(st) { e.state = st; var f = e.cbs; e.cbs = []; f.forEach(function (fn) { fn(); }); }
    e.img.onload = function () { settle('ok'); };
    e.img.onerror = function () { settle('bad'); };
    e.img.src = (SB.Cutouts.base || '') + k.file;
  }
  function ready(id) { var e = IMG[id]; return !!(e && e.state === 'ok'); }

  /* ---------------- the copier: a grayscale picture to ink, the light parts left bare ---------------- */

  /* tonerize(src, ink, o): src a canvas of a grayscale picture (alpha kept). Out: a canvas of the same size with ink
   * where the copier would put toner: solid in the darks, a 45-degree dot screen in the mids, nothing in the lights.
   * o.invert prints the lights instead (white ink on black vinyl). o.cell dot size, o.contrast, o.bias. */
  function tonerize(src, ink, r, o) {
    o = o || {};
    var W = src.width, H = src.height, d = src.getContext('2d').getImageData(0, 0, W, H).data;
    var out = mk(W, H), oc = out.getContext('2d'), im = oc.createImageData(W, H), od = im.data, I = rgb(ink);
    var cell = o.cell || 4, con = o.contrast || 1.6, bias = o.bias || 0, ca = Math.SQRT1_2, x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var k = (y * W + x) * 4;
      if (d[k + 3] < 40) continue;
      var l = (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255;
      if (o.invert) l = 1 - l;
      l = (l - 0.5) * con + 0.5 + bias + (r.next() - 0.5) * 0.08;
      var a;
      if (l < 0.18) a = 1; else if (l > 0.88) a = 0;
      else {
        var u = (x * ca + y * ca) / cell, v = (-x * ca + y * ca) / cell, fu = u - Math.floor(u) - 0.5, fv = v - Math.floor(v) - 0.5;
        a = Math.sqrt(fu * fu + fv * fv) * 1.4142 < Math.sqrt((0.88 - l) / 0.7) ? 1 : 0;
      }
      if (a && r.next() < 0.01) a = 0;
      if (!a) continue;
      od[k] = I[0]; od[k + 1] = I[1]; od[k + 2] = I[2]; od[k + 3] = 245;
    }
    oc.putImageData(im, 0, 0);
    return out;
  }

  /* the photo drawn grayscale to fit (cover) a box of bw x bh, anchored to the top so heads stay in */
  function photoBox(id, bw, bh, o) {
    o = o || {};
    var e = IMG[id], c = mk(bw, bh), cc = c.getContext('2d');
    if (!e || e.state !== 'ok') return null;
    var iw = e.img.naturalWidth, ih = e.img.naturalHeight, s = o.contain ? Math.min(bw / iw, bh / ih) : Math.max(bw / iw, bh / ih) * (o.zoom || 1);
    var dw = iw * s, dh = ih * s, dx = (bw - dw) / 2 + (o.dx || 0) * bw, dy = o.contain ? bh - dh : Math.min(0, (bh - dh) * (o.ay == null ? 0.15 : o.ay));
    cc.filter = 'grayscale(1) contrast(' + (o.contrast || 1.15) + ')';
    if (o.flip) { cc.translate(bw, 0); cc.scale(-1, 1); dx = bw - dx - dw; }
    cc.drawImage(e.img, dx, dy, dw, dh);
    return c;
  }

  /* ---------------- lettering ---------------- */

  var FONT = { gothic: '"SB Gothic", Impact, sans-serif', type: '"SB Type", "Courier New", monospace', mono: '"SB Mono", monospace' };

  /* the name set to fill a box (x, y top-left, w, h), centred; returns the width used. t: a Skeleton treatment or a
   * font key (gothic, type, mono). o.ink, o.ink2 (bubble shadow), o.paper (stencil cuts), o.lower, o.align */
  function setName(c, text, x, y, w, h, t, o) {
    o = o || {};
    var s = o.lower ? String(text).toLowerCase() : String(text).toUpperCase(), ink = o.ink || TONER;
    if (FONT[t]) {
      c.save(); c.fillStyle = ink; c.textBaseline = 'alphabetic';
      var probe = 100; c.font = (t === 'type' ? '400 ' : '400 ') + probe + 'px ' + FONT[t];
      var mw = c.measureText(s).width || 1, cap = t === 'gothic' ? 0.86 : 0.7;
      var size = Math.min(h / cap, w / mw * probe);
      c.font = '400 ' + size + 'px ' + FONT[t];
      var tw = c.measureText(s).width, x0 = o.align === 'left' ? x : x + (w - tw) / 2, base = y + (h + size * cap) / 2;
      if (t === 'gothic' && o.squash !== false && size * cap < h * 0.9) { /* tall and tight, like a screen-print logo */
        var sy = Math.min(1.6, h * 0.84 / (size * cap));
        c.translate(x0, y + h / 2 + size * cap * sy / 2); c.scale(1, sy); c.fillText(s, 0, 0);
      } else c.fillText(s, x0, base);
      c.restore();
      return tw;
    }
    if (!SB.Skeleton) return 0;
    var per = SB.Skeleton.measure(s, 10, t) / 10 || 1, sz = Math.min(h * 0.8, w / per), ww = per * sz;
    var xx = o.align === 'left' ? x : x + (w - ww) / 2, yy = y + (h + sz) / 2;
    SB.Skeleton.draw(c, s, xx, yy, sz, t, { ink: ink, ink2: o.ink2, paper: o.paper || WHITE, maxWidth: w, rng: SB.rng.make('stkL:' + s + ':' + t) });
    return ww;
  }

  /* how much of the box's height the name gets on one line (1 = fills it) */
  function oneLine(c, text, w, h, t) {
    var s = String(text).toUpperCase(), per;
    if (FONT[t]) { c.save(); c.font = '400 100px ' + FONT[t]; per = c.measureText(s).width / 100 / (t === 'gothic' ? 0.86 : 0.7); c.restore(); }
    else per = SB.Skeleton ? SB.Skeleton.measure(s, 10, t) / 10 / 0.8 : s.length * 0.7;
    return Math.min(1, w / (per || 1) / h);
  }

  /* two words or more go on two lines when one line would come out small */
  function setNameLines(c, text, x, y, w, h, t, o) {
    var words = String(text).split(/\s+/);
    if (words.length < 2 || oneLine(c, text, w, h, t) > 0.62) return setName(c, text, x, y, w, h, t, o);
    var cut = 1, best = 1e9;
    for (var i = 1; i < words.length; i++) { var a = words.slice(0, i).join(' ').length, b = words.slice(i).join(' ').length, d = Math.abs(a - b); if (d < best) { best = d; cut = i; } }
    var gap = h * 0.06, lh = (h - gap) / 2;
    setName(c, words.slice(0, cut).join(' '), x, y, w, lh, t, o);
    setName(c, words.slice(cut).join(' '), x, y + lh + gap, w, lh, t, o);
    return w;
  }

  /* ---------------- sticker stock: shapes, die-cut edge, wear ---------------- */

  function roundRect(c, x, y, w, h, rad) {
    c.beginPath(); c.moveTo(x + rad, y); c.lineTo(x + w - rad, y); c.quadraticCurveTo(x + w, y, x + w, y + rad); c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h); c.lineTo(x + rad, y + h); c.quadraticCurveTo(x, y + h, x, y + h - rad); c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y); c.closePath();
  }

  /* a die-cut: the art's own shape grown by `edge` px of white backing, with a hard drop shadow */
  function dieCut(art, edge, r) {
    var W = art.width, H = art.height, pad = edge + 6, out = mk(W + pad * 2, H + pad * 2), oc = out.getContext('2d');
    var sil = mk(out.width, out.height), sc = sil.getContext('2d');
    for (var k = 0; k < 24; k++) { var a = k * TAU / 24; sc.drawImage(art, pad + Math.cos(a) * edge, pad + Math.sin(a) * edge); }
    sc.globalCompositeOperation = 'source-in'; sc.fillStyle = '#000'; sc.fillRect(0, 0, sil.width, sil.height);
    oc.globalAlpha = 0.5; oc.drawImage(sil, 3, 4); oc.globalAlpha = 1;
    sc.fillStyle = WHITE; sc.fillRect(0, 0, sil.width, sil.height);
    oc.drawImage(sil, 0, 0); oc.drawImage(art, pad, pad);
    return out;
  }

  /* scuffs, a sun-faded patch, a lifted corner: a sticker that has been carried around */
  function wear(c, W, H, r, shape) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    var n = r.int(4, 12);
    for (var i = 0; i < n; i++) {
      c.strokeStyle = 'rgba(255,255,250,' + r.range(0.25, 0.6) + ')'; c.lineWidth = r.range(0.6, 1.6);
      var x = r.range(0, W), y = r.range(0, H), L = r.range(4, 22), a = r.range(-0.5, 0.5);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
    }
    if (r.chance(0.5)) {
      var gx = r.range(0, W), gy = r.range(0, H), g = c.createRadialGradient(gx, gy, 0, gx, gy, W * r.range(0.2, 0.45));
      g.addColorStop(0, 'rgba(250,248,238,.28)'); g.addColorStop(1, 'rgba(250,248,238,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    c.restore();
  }

  /* lay the finished face (a canvas) down: shadow under it, its corner lifted when `peel` */
  function mount(face, W, H, r, o) {
    o = o || {};
    var out = mk(W, H), c = out.getContext('2d'), rot = o.rot == null ? r.range(-0.05, 0.05) : o.rot;
    c.translate(W / 2, H / 2); c.rotate(rot);
    var s = Math.min((W - 6) / face.width, (H - 6) / face.height, 1) * (o.fill || 1);
    s = Math.min(s, (W - 8) / face.width, (H - 8) / face.height);
    c.scale(s, s);
    c.drawImage(face, -face.width / 2, -face.height / 2);
    return out;
  }

  /* the backed rectangle most stickers are: shadow, white or coloured stock in a rounded or square cut */
  function backed(W, H, stock, r, o) {
    o = o || {};
    var cv = mk(W, H), c = cv.getContext('2d'), rad = o.rad == null ? (r.chance(0.5) ? H * 0.08 : 1) : o.rad;
    c.fillStyle = 'rgba(0,0,0,.45)'; roundRect(c, 3, 4, W - 6, H - 6, rad); c.fill();
    c.fillStyle = stock; roundRect(c, 0, 0, W - 6, H - 6, rad); c.fill();
    return { cv: cv, c: c, w: W - 6, h: H - 6, clip: function () { roundRect(c, 0, 0, W - 6, H - 6, rad); c.clip(); } };
  }

  /* ---------------- the formats ---------------- */

  var DRAW = {};

  /* photocopy on copy paper: the photo on one side or full bleed, the name in a black bar or straight on the print */
  DRAW.photo = function (p, W, H, r) {
    var b = backed(W, H, p.stock, r, { rad: 1 }), c = b.c, w = b.w, h = b.h;
    c.save(); b.clip();
    var side = p.layout === 'side', pw = side ? Math.round(w * 0.42) : w, px = side && p.flip ? w - pw : 0;
    var ph = photoBox(p.pic, pw, h, { flip: p.flip, ay: 0.12, zoom: side ? 1 : 1.05 });
    if (ph) c.drawImage(tonerize(ph, TONER, r, { cell: Math.max(3, H / 26), contrast: 1.7, bias: side ? 0 : 0.12 }), px, 0);
    if (side) {
      var nx = p.flip ? 6 : pw + 6, nw = w - pw - 12;
      setNameLines(c, p.name, nx, h * 0.08, nw, p.line ? h * 0.62 : h * 0.84, p.nameT, { ink: TONER, paper: p.stock });
      if (p.line) setName(c, p.line, nx, h * 0.72, nw, h * 0.16, 'type', { ink: TONER, lower: true });
    } else {
      var bt = p.nameT === 'bubble' ? 'gothic' : p.nameT, bh = oneLine(c, p.name, w * 0.9, h * 0.32, bt) < 0.6 ? h * 0.56 : h * 0.42, by = p.barTop ? 0 : h - bh;
      c.fillStyle = TONER; c.fillRect(0, by, w, bh);
      setNameLines(c, p.name, w * 0.05, by + bh * 0.12, w * 0.9, bh * 0.76, bt, { ink: p.stock, paper: TONER });
    }
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* black vinyl, printed in one light ink: the name big, a photo or a line beside it */
  DRAW.vinyl = function (p, W, H, r) {
    var b = backed(W, H, BLACK, r, {}), c = b.c, w = b.w, h = b.h, ink = p.lightInk;
    c.save(); b.clip();
    c.strokeStyle = ink; c.lineWidth = 2; if (p.rule) { roundRect(c, 5, 5, w - 10, h - 10, 3); c.stroke(); }
    var px = 0, pw = 0;
    if (p.pic && p.layout !== 'full') {
      pw = Math.round(w * 0.34); var ph = photoBox(p.pic, pw, h - 4, { flip: p.flip, ay: 0.1 });
      if (ph) c.drawImage(tonerize(ph, ink, r, { invert: true, cell: Math.max(3, H / 26), contrast: 1.5 }), p.flip ? w - pw - 4 : 4, 2);
      px = p.flip ? 0 : pw;
    }
    var nw = w - pw - 16;
    setNameLines(c, p.name, px + 8, h * 0.1, nw, p.line ? h * 0.6 : h * 0.8, p.nameT, { ink: ink, paper: BLACK, ink2: p.ink });
    if (p.line) setName(c, p.line, px + 8, h * 0.74, nw, h * 0.14, 'mono', { ink: ink, lower: false });
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* a HELLO tag with the name in sharpie */
  DRAW.hello = function (p, W, H, r) {
    var b = backed(W, H, WHITE, r, { rad: H * 0.12 }), c = b.c, w = b.w, h = b.h, band = p.ink;
    c.save(); b.clip();
    c.fillStyle = band; c.fillRect(0, 0, w, h * 0.34); c.fillRect(0, h * 0.9, w, h * 0.1);
    setName(c, 'HELLO', w * 0.2, h * 0.03, w * 0.6, h * 0.17, 'gothic', { ink: WHITE, squash: false });
    setName(c, 'my band is', w * 0.3, h * 0.21, w * 0.4, h * 0.1, 'type', { ink: WHITE, lower: true });
    setName(c, p.name, w * 0.06, h * 0.38, w * 0.88, h * 0.48, 'marker', { ink: TONER });
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* a plain mailing label, ruled, the name in sharpie across it, maybe a stamp of a photo */
  DRAW.label = function (p, W, H, r) {
    var b = backed(W, H, '#F7F5EE', r, { rad: 2 }), c = b.c, w = b.w, h = b.h;
    c.save(); b.clip();
    c.fillStyle = p.ink; c.fillRect(0, 0, w, h * 0.13);
    setName(c, r.pick(['FROM:', 'SHIP TO:', 'PRIORITY', 'FRAGILE']), 6, h * 0.015, w * 0.4, h * 0.1, 'mono', { ink: WHITE, align: 'left' });
    c.strokeStyle = 'rgba(40,40,40,.25)'; c.lineWidth = 1;
    for (var i = 0; i < 4; i++) { var y = h * (0.36 + i * 0.17); c.beginPath(); c.moveTo(8, y); c.lineTo(w - 8, y); c.stroke(); }
    var pw = 0;
    if (p.pic) {
      pw = Math.round(h * 0.62); var ph = photoBox(p.pic, pw, pw, { ay: 0.1 });
      if (ph) { c.save(); c.translate(w - pw - 8, h * 0.24); c.rotate(r.range(-0.08, 0.08)); c.fillStyle = WHITE; c.fillRect(-2, -2, pw + 4, pw + 4); c.drawImage(tonerize(ph, TONER, r, { cell: 3 }), 0, 0); c.restore(); }
    }
    c.save(); c.translate(0, 0); c.rotate(r.range(-0.05, 0.03));
    setNameLines(c, p.name, 8, h * 0.2, w - pw - 22, h * 0.7, p.nameT === 'drip' ? 'drip' : 'marker', { ink: p.marker });
    c.restore();
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* the bumper sticker: two colours, a slogan with the name in it */
  DRAW.bumper = function (p, W, H, r) {
    var b = backed(W, H, p.bumperBg, r, { rad: 2 }), c = b.c, w = b.w, h = b.h, fg = lum(p.bumperBg) > 0.5 ? TONER : WHITE;
    c.save(); b.clip();
    c.strokeStyle = p.ink; c.lineWidth = 3; c.strokeRect(5, 5, w - 10, h - 10);
    var parts = p.slogan.split('{N}'), pre = parts[0].trim(), post = (parts[1] || '').trim();
    if (pre && post && p.name.length > 12) post = '';
    var nh = pre && post ? 0.44 : 0.56, y = h * 0.12;
    if (pre) { setName(c, pre, w * 0.08, y, w * 0.84, h * 0.2, 'gothic', { ink: fg, squash: false }); y += h * 0.23; }
    setNameLines(c, p.name, w * 0.06, y, w * 0.88, h * nh, 'gothic', { ink: p.ink });
    y += h * (nh + 0.03);
    if (post) setName(c, post, w * 0.08, y, w * 0.84, h * 0.2, 'gothic', { ink: fg, squash: false });
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* the logo on its own, die-cut round its letters */
  DRAW.diecut = function (p, W, H, r) {
    var aw = W - 24, ah = H - 24, art = mk(aw, ah), c = art.getContext('2d');
    if (p.pic && r.chance(0.5)) {
      var pw = Math.round(ah * 0.9), ph = photoBox(p.pic, pw, ah, { contain: true });
      if (ph) c.drawImage(tonerize(ph, TONER, r, { cell: 3, contrast: 1.8 }), 0, 0);
      setNameLines(c, p.name, pw * 0.7, ah * 0.08, aw - pw * 0.7, ah * 0.84, p.nameT, { ink: p.ink, ink2: TONER, paper: WHITE });
    } else setNameLines(c, p.name, 0, 0, aw, ah, p.nameT, { ink: p.ink, ink2: TONER, paper: WHITE });
    var cut = dieCut(art, Math.max(5, H * 0.07), r);
    return mount(cut, W, H, r, { rot: r.range(-0.08, 0.08) });
  };

  /* an oval: the photo in the middle on copy paper, the name in a band around the bottom */
  DRAW.oval = function (p, W, H, r) {
    var cv = mk(W, H), c = cv.getContext('2d'), cx = W / 2, cy = H / 2, rx = W / 2 - 6, ry = H / 2 - 6;
    c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(cx + 3, cy + 4, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = p.ink; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fill();
    c.fillStyle = p.stock; c.beginPath(); c.ellipse(cx, cy, rx - 5, ry - 5, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.ellipse(cx, cy, rx - 5, ry - 5, 0, 0, TAU); c.clip();
    var pw = Math.round(rx * 0.9), ph = photoBox(p.pic, pw, ry * 2, { ay: 0.1, flip: p.flip });
    if (ph) c.drawImage(tonerize(ph, TONER, r, { cell: Math.max(3, H / 28), contrast: 1.7 }), p.flip ? cx + rx * 0.12 : cx - rx * 0.12 - pw, cy - ry);
    var nx = p.flip ? cx - rx * 0.78 : cx - rx * 0.05, nw = rx * 0.82;
    setNameLines(c, p.name, nx, cy - ry * 0.55, nw, ry * (p.line ? 0.9 : 1.1), p.nameT, { ink: TONER, paper: p.stock, ink2: p.ink });
    if (p.line) setName(c, p.line, nx, cy + ry * 0.42, nw, ry * 0.22, 'type', { ink: TONER, lower: true });
    c.restore();
    wear(c, W, H, r);
    return cv;
  };

  /* ransom: each letter cut from a different scrap, pasted down crooked on a strip of tape-coloured paper */
  DRAW.ransom = function (p, W, H, r) {
    var art = mk(W - 20, H - 20), c = art.getContext('2d'), s = String(p.name).toUpperCase(), chars = s.split(''), n = chars.length;
    var words = s.split(/\s+/), twoLines = words.length > 1 && (n > 9 || art.width / n < art.height * 0.5), lines = twoLines ? [] : [s];
    if (twoLines) { var half = Math.ceil(words.length / 2); lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')]; }
    var rows = lines.length, rh = art.height / rows, grounds = [WHITE, '#E6E1D3', TONER, p.ink, '#ECD668', '#F0B2C0', '#B4CDE4'];
    var faces = ['900 X "SB Gothic", Impact, sans-serif', '400 X "SB Type", serif', '700 X "SB Mono", monospace', '700 X Georgia, serif', 'italic 900 X Georgia, serif'];
    lines.forEach(function (ln, row) {
      var m = ln.length, adv = Math.min(art.width / m, rh * 0.78), x0 = (art.width - adv * m) / 2, prev = null;
      for (var i = 0; i < m; i++) {
        var ch = ln.charAt(i); if (ch === ' ') continue;
        var g; do { g = r.pick(grounds); } while (g === prev); prev = g;
        var sz = Math.min(rh * 0.9, adv * 1.3) * r.range(0.9, 1.05), bx = x0 + adv * i, by = row * rh + (rh - sz) / 2 + r.range(-2, 2);
        c.save(); c.translate(bx + adv / 2, by + sz / 2); c.rotate(r.range(-0.14, 0.14));
        c.fillStyle = g; c.fillRect(-adv / 2 + 0.5, -sz / 2, adv - 1, sz);
        c.fillStyle = lum(g) > 0.45 ? TONER : WHITE; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = r.pick(faces).replace('X', Math.round(sz * 0.8) + 'px'); c.fillText(r.chance(0.8) ? ch : ch.toLowerCase(), 0, sz * 0.04);
        c.restore();
      }
    });
    return mount(dieCut(art, Math.max(4, H * 0.06), r), W, H, r, { rot: r.range(-0.05, 0.05) });
  };

  /* fluorescent stock, one black ink: a big photo knocked into the colour, the name huge across it */
  DRAW.fluor = function (p, W, H, r) {
    var b = backed(W, H, p.fluor, r, { rad: r.chance(0.5) ? 2 : H * 0.12 }), c = b.c, w = b.w, h = b.h;
    c.save(); b.clip();
    if (p.pic) {
      var ph = photoBox(p.pic, w, h, { ay: 0.2, zoom: 1.1, flip: p.flip });
      if (ph) { c.globalAlpha = 0.9; c.drawImage(tonerize(ph, TONER, r, { cell: Math.max(4, H / 18), contrast: 1.3, bias: 0.38 }), 0, 0); c.globalAlpha = 1; }
    }
    /* misregistered: a second pass of the name in the other ink, knocked a few px off */
    var t = p.nameT === 'type' || p.nameT === 'mono' ? 'gothic' : p.nameT;
    setNameLines(c, p.name, w * 0.06 + 3, h * 0.14 + 2, w * 0.88, h * 0.72, t, { ink: p.ink, paper: p.fluor });
    setNameLines(c, p.name, w * 0.06, h * 0.14, w * 0.88, h * 0.72, t, { ink: TONER, paper: p.fluor });
    c.restore();
    wear(c, w, h, r);
    return b.cv;
  };

  /* ---------------- plan and make ---------------- */

  function plan(band) {
    band = band || {};
    var id = band.id == null ? '?' : band.id, r = SB.rng.make('stk:' + id), f = fam(band), name = String(band.name || '?');
    var format = weighted(r, WEIGHTS[f] || WEIGHTS.ART);
    if (format === 'ransom' && name.replace(/\s/g, '').length > 14) format = 'diecut';
    var roles = PICS[f] || PICS.ART, pool = [];
    roles.forEach(function (ro) { cuts().forEach(function (k) { if (k.role === ro) pool.push(k.id); }); });
    var pic = pool.length ? r.pick(pool) : null;
    var k = pic ? cutById(pic) : null;
    var stock = r.pick(STOCK), ink = r.pick(INK);
    return {
      id: id, name: name, fam: f, format: format, pic: pic,
      flip: k ? (k.facing === 'left') : r.chance(0.5),
      layout: r.chance(0.55) ? 'side' : 'full', barTop: r.chance(0.35), rule: r.chance(0.5),
      stock: stock, ink: ink, lightInk: r.pick(ON_BLACK), fluor: r.pick(FLUOR), marker: r.chance(0.8) ? TONER : '#C62B22',
      bumperBg: r.pick([WHITE, BLACK, '#ECD668', '#F0B2C0', '#B4CDE4']),
      nameT: r.pick(NAME_T[f] || NAME_T.ART),
      line: r.chance(0.45) ? r.pick(LINES[f] || LINES.ART) : null,
      slogan: r.pick(BUMPER).replace('{N}', '{N}')
    };
  }

  function needsPic(p) { return !!p.pic && (p.format === 'photo' || p.format === 'oval' || p.format === 'fluor' || p.format === 'vinyl' || p.format === 'label' || p.format === 'diecut'); }

  function make(band, o) {
    o = o || {};
    var w = o.w || 200, h = o.h || Math.round(w * 0.42), S = o.scale || 2, W = Math.round(w * S), H = Math.round(h * S);
    var p = plan(band); if (o.format) p.format = o.format; var r = SB.rng.make('stkd:' + p.id + ':' + p.format), cv;
    var fmt = p.format;
    if (needsPic(p) && !ready(p.pic)) {
      load(p.pic, o.onload);
      if (fmt === 'photo' || fmt === 'oval') fmt = 'vinyl';
    }
    try { cv = DRAW[fmt](p, W, H, r); } catch (e) { cv = DRAW.vinyl(p, W, H, r); }
    var out = cv.width === W && cv.height === H ? cv : (function () { var m = mk(W, H); m.getContext('2d').drawImage(cv, 0, 0, W, H); return m; })();
    out.style.width = w + 'px'; out.style.height = h + 'px';
    out.setAttribute('role', 'img'); out.setAttribute('aria-label', p.name);
    return out;
  }

  function preload(bands, cb) {
    var ids = [];
    (bands || []).forEach(function (b) { var p = plan(b); if (p.pic && ids.indexOf(p.pic) < 0) ids.push(p.pic); });
    var left = ids.length; if (!left) { if (cb) cb(); return; }
    ids.forEach(function (id) { load(id, function () { if (--left === 0 && cb) cb(); }); });
  }

  return { make: make, plan: plan, preload: preload, formats: FORMATS.slice(), _tonerize: tonerize };
});
