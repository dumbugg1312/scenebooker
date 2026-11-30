/* Scene Booker: art/pasteup.js
 * SB.Pasteup, the paste-up flyer sheet (spec 15 section 6). The model and the drawing of a flyer the player pastes up by
 * hand on the craft mat (the editor itself is the paste-up mode of js/art/flyerdesk.js).
 *
 * The sheet (show.flyer.paste):
 *   { v: 1, paper, ink, pieces: [{ id, type: 'text'|'cut'|'tape'|'shape', role, band, text, font, size, x, y, rot, w, style, cut, flip }] }
 *   paper / ink   keys of the flyer's own sets (SB.Flyer.colors(): papers, inks). The whole sheet is one ink on one paper.
 *   x, y          the piece's centre on the 850 x 1100 sheet; rot in degrees, clockwise.
 *   text pieces   role: bands | from | venue | date | doors | music | price | ages | rules | presenter | free;
 *                 band: the bill index for one band's own scrap (no band: the whole bill in one stack);
 *                 font: a lettering id (a Skeleton hand such as 'marker', 'typewriter', 'f:<slug>' from SB.Lettering, or
 *                 one of the three game faces 'ui:heavy' | 'ui:serif' | 'ui:type'); size: the capital height in sheet units;
 *                 style (the look): typed | cut | ransom | marker | stamp | label. Lines split on '\n'.
 *   cut pieces    cut: an SB.Cutouts id; w: the width; style: cut (scissor edge) | print (a photo print) | bare; flip.
 *   tape pieces   w: the length, size: the width.  shape pieces: style burst | block | ring | arrow, size: the width.
 * The order of pieces is the order they are pasted: later ones lie on top.
 *
 * Functions (all pure except draw, which paints a canvas):
 *   empty(paper, ink) -> a blank sheet          faces() -> [{ id, name, kind }]       box(piece) -> { w, h }
 *   corners(piece) -> [[x, y] x4]                hitTest(paste, x, y, slop) -> piece id | null
 *   coverage(paste, i) -> { covered, on }        readable(paste, i) -> bool (big enough, on the sheet, not covered, inked)
 *   needs(spec) -> [fact]: the facts this show's flyer has to carry (ages only when the room restricts, the house line only
 *                at house and DIY rooms, where they're from only with a touring band)
 *   info(paste, show, spec) -> { bands, from, venue, date, doors, music, price, ages, rules }: true when a readable piece
 *                carries it (a free scrap counts when its words name the fact)
 *   scraps(spec, show) -> [{ key, role, band, text, needed, choice }]: the tray's ready-worded pieces
 *   piece(scrap, spec, o) -> a new text piece with this scrap's usual face, look and size (not on the sheet yet)
 *   add(paste, piece, at) -> the piece, put on the sheet (at {x, y}, or the first free spot); pictures go under the words
 *   autoLayout(paste, spec, n) -> a new sheet: every needed scrap placed, no text box touching another; n picks one of
 *                a few arrangements, so pressing again gives another
 *   draw(canvas, paste, spec, opts) -> true when everything was in (fonts, photos); else it loads them and draws again.
 *                opts: { width, dpr, toner (false: the quick tint used while dragging), style (false: leave the canvas's
 *                CSS size alone), noWait, onRedraw }. The sheet is composed in grey from cached piece sprites, then
 *                given one photocopier pass in its ink on its paper (SB.Scenes.copier).
 *   need(paste, cb): load every font and photo the sheet uses, then cb().
 */
(function () {
  'use strict';

  var W = 850, H = 1100, LH = 1.28, MIN_READ = 16, MAX_PIECES = 120, MAX_TEXT = 240;
  var FACTS = ['bands', 'from', 'venue', 'date', 'doors', 'music', 'price', 'ages', 'rules'];
  var ROLES = FACTS.concat(['presenter', 'free']);
  var STYLES = ['typed', 'cut', 'ransom', 'marker', 'stamp', 'label'];
  var SHAPES = ['burst', 'block', 'ring', 'arrow'];
  var CUT_LOOKS = ['cut', 'print', 'bare'];
  var HOUSE = { HOUSE: 1, DIY: 1 };
  /* the padding round the letters for each look, as shares of the letter height [across, down] */
  var PAD = { typed: [0.45, 0.32], cut: [0.5, 0.42], ransom: [0.14, 0.36], marker: [0.08, 0.06], stamp: [0.55, 0.42], label: [0.45, 0.28] };
  var SHAPE_H = { burst: 1, block: 0.62, ring: 0.72, arrow: 0.42 };
  var DRAWN = { marker: 1, block: 1, stencil: 1, bubble: 1, drip: 1, nib: 1, spike: 1, tape: 1 };
  var UI_FACES = { 'ui:heavy': ['Heavy type', 'heavy', 0.74, '800', 'sans-serif'], 'ui:serif': ['Book type', 'serif', 0.68, '700', 'serif'],
                   'ui:type': ['Plain typed', 'type', 0.6, '400', 'monospace'] };
  var RANSOM_POOL = ['f:bebas-neue', 'f:abril-fatface', 'typewriter', 'f:alfa-slab-one', 'ui:serif', 'f:archivo-black', 'f:ultra', 'ui:heavy'];
  /* the headline hand for a bill, by the sound most of it shares (the flyer's own families) */
  var FAM_FACE = { FAST: 'f:bebas-neue', MELODIC: 'bubble', CRUST: 'stencil', GARAGE: 'f:rye', EMO: 'f:covered-by-your-grace',
                   METAL: 'f:metal-mania', ART: 'f:abril-fatface', PARTY: 'f:bangers' };
  var PIC_ROLES = ['singer', 'guitar', 'bass', 'drums', 'crowd', 'diver', 'singguitar'];
  /* the flyer's ink and paper sets (js/art/flyer.js), for Node and for a load without the flyer */
  var INK0 = { toner: '#1A1A1A', copyGray: '#7D7D78', fireRed: '#E03A2F', ballpointBlue: '#2F4FB5', bayouTeal: '#0F7C82',
               oliveDrab: '#6B6B2E', fluorPink: '#FF48B0', fluorOrange: '#FF6C2F', fluorYellow: '#FFE800', mint: '#5FD4A8',
               lavender: '#A58CE0', brick: '#9C3B27' };
  var PAPER0 = { copyWhite: '#F7F6F1', newsprint: '#E6E1D3', goldenrod: '#F2C14E', pastelPink: '#F6C9D4', pastelBlue: '#C9DDF0',
                 pastelGreen: '#D3EBC5', kraft: '#C8A77A', cardboard: '#B8916A', blackStock: '#1C1B1A' };
  var WHITE_INK = '#EEEBE2';

  SB.Content = SB.Content || {};
  SB.Content.ui = SB.Content.ui || {};
  /* the words on the scraps, and what each fact is called on the checklist */
  var WORDS = SB.Content.ui.pasteup = {
    fact: { bands: 'The bands', from: 'Where the touring band is from', venue: 'The venue', date: 'The date', doors: 'Doors',
            music: 'Music', price: 'The price', ages: 'Ages', rules: 'A house line' },
    /* what tends to happen when a fact is left off (C.FLYER_INFO), one plain sentence each */
    miss: {
      bands: 'Nobody can tell who is playing, so it reads like a TBA flyer and pulls fewer people.',
      from: 'People won\'t know the touring band came from out of town, so they pull a little less.',
      venue: 'Without the place on it the flyer hardly works. People can\'t find the show.',
      date: 'Without the date on it the flyer hardly works. Nobody knows which night.',
      doors: 'With no doors time people drift in later.',
      music: 'With no music time the first band plays to fewer people, and a few don\'t come at all.',
      price: 'With no price a few people stay home, and a few walk off at the door.',
      ages: 'With no ages on it some under-age kids show up and get turned away at the door.',
      rules: 'With no house line somebody is likelier to disrespect the space.'
    },
    doors: 'DOORS {t}', music: 'MUSIC {t}', from: 'FROM {home}', fromBand: '{name} FROM {home}', fromOne: '{name}, FROM {home}', presents: '{name} PRESENTS',
    allAges: 'ALL AGES', noOne: 'NO ONE TURNED AWAY', date: '{dow} {mon} {d}',
    rules: ['RESPECT THE SPACE', 'BE COOL TO THE NEIGHBORS', 'KEEP IT DOWN OUTSIDE', 'NO DRINKS OUT FRONT'],
    face: { marker: 'Marker', block: 'Block letters', stencil: 'Stencil', bubble: 'Bubble letters', drip: 'Drippy', nib: 'Pen nib',
            spike: 'Spiky', tape: 'Tape letters', typewriter: 'Typewriter' }
  };

  function fill(s, ctx) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return ctx && ctx[k] != null ? String(ctx[k]) : ''; }); }
  function copy(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rng(seed) { return SB.rng && SB.rng.make ? SB.rng.make('pu:' + seed) : { next: Math.random, range: function (a, b) { return a + Math.random() * (b - a); } }; }
  function hasDoc() { return typeof document !== 'undefined' && !!document.createElement; }

  /* ------------------------------------------------------------------ */
  /* colours                                                             */
  /* ------------------------------------------------------------------ */

  var COLORS = null;
  function colors() {
    if (!COLORS) COLORS = SB.Flyer && typeof SB.Flyer.colors === 'function' ? SB.Flyer.colors() : { inks: INK0, papers: PAPER0 };
    return COLORS;
  }
  function rgb(hex) { var x = parseInt(String(hex).slice(1), 16) || 0; return [(x >> 16) & 255, (x >> 8) & 255, x & 255]; }
  function lum(hex) {
    var c = rgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /** the ink and paper a sheet prints in. A dark ink on black stock prints as white ink (what anyone would load). */
  function inks(paste) {
    var C = colors(), paper = C.papers[paste && paste.paper] || PAPER0.copyWhite, ink = C.inks[paste && paste.ink] || INK0.toner, dark = lum(paper) < 0.2;
    if (dark && contrast(ink, paper) < 3) ink = WHITE_INK;
    return { ink: ink, paper: paper, dark: dark, ok: contrast(ink, paper) >= 1.9 };
  }
  /** can this ink be read on this paper? (the editor greys out the ones that can't) */
  function inkOk(inkKey, paperKey) { return inks({ ink: inkKey, paper: paperKey }).ok; }

  /* ------------------------------------------------------------------ */
  /* lettering                                                           */
  /* ------------------------------------------------------------------ */

  var CSSV = null;
  function cssFaces() {
    if (CSSV) return CSSV;
    var d = { heavy: 'sans-serif', serif: 'serif', type: 'monospace' };
    try {
      if (hasDoc() && typeof getComputedStyle === 'function' && document.documentElement) {
        var cs = getComputedStyle(document.documentElement);
        Object.keys(d).forEach(function (k) { var v = cs.getPropertyValue('--font-' + k); if (v && v.trim()) d[k] = v.trim(); });
      }
    } catch (e) { /* the generic stacks */ }
    CSSV = d;
    return d;
  }
  /** face(id) -> { id, kind: 'drawn' | 'css', family, weight, cap } */
  function face(id) {
    var L = SB.Lettering && SB.Lettering.get ? SB.Lettering.get(id) : null, u = UI_FACES[id];
    if (DRAWN[id]) return { id: id, kind: SB.Skeleton && SB.Skeleton.draw ? 'drawn' : 'css', family: cssFaces().heavy, weight: '800', cap: 0.74 };
    if (id === 'typewriter') return { id: id, kind: 'css', family: cssFaces().type, weight: '400', cap: 0.6 };
    if (u) return { id: id, kind: 'css', family: cssFaces()[u[1]] + ', ' + u[4], weight: u[3], cap: u[2] };
    if (L && L.kind === 'font') return { id: id, kind: 'css', family: SB.Lettering.family(id), weight: String(L.weight), cap: L.cap, font: true };
    return { id: 'ui:heavy', kind: 'css', family: cssFaces().heavy, weight: '800', cap: 0.74 };
  }
  /** every lettering the editor offers: the drawn hands, the typewriter, the bundled display faces, the game's three */
  function faces() {
    var out = [], L = SB.Lettering && SB.Lettering.list ? SB.Lettering.list : null;
    if (L) L.forEach(function (l) { out.push({ id: l.id, name: l.name, kind: l.kind }); });
    else Object.keys(DRAWN).concat(['typewriter']).forEach(function (id) { out.push({ id: id, name: WORDS.face[id] || id, kind: 'drawn' }); });
    Object.keys(UI_FACES).forEach(function (id) { out.push({ id: id, name: UI_FACES[id][0], kind: 'ui' }); });
    return out;
  }
  function fontReady(id) { var f = face(id); return !f.font || !SB.Lettering || !SB.Lettering.ready || SB.Lettering.ready(id); }

  var MC = null;
  function measurer() {
    if (MC === null) { MC = false; if (hasDoc()) { try { var c = document.createElement('canvas'); MC = c.getContext ? c.getContext('2d') || false : false; } catch (e) { MC = false; } } }
    return MC || null;
  }
  function cssFont(f, em) { return f.weight + ' ' + (Math.round(em * 10) / 10) + 'px ' + f.family; }
  /** the width of one line in sheet units, letters `size` tall */
  function measure(text, id, size) {
    var f = face(id), m, em;
    text = String(text || '');
    if (!text) return 0;
    if (DRAWN[id]) return SB.Skeleton && SB.Skeleton.measure ? SB.Skeleton.measure(text, size, id) : text.length * size * 0.82;
    em = size / f.cap;
    m = measurer();
    if (m && fontReady(id) && m.measureText) { m.font = cssFont(f, 100); return m.measureText(text).width * em / 100; }
    return text.length * em * (id === 'typewriter' || id === 'ui:type' ? 0.6 : 0.56);
  }
  /* the ransom letters: each its own scrap, its own face, a little bigger or smaller */
  function ransomLetters(text, size, seed) {
    var r = rng('rn:' + text), out = [], i, ch, f, k, w;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      if (ch === ' ') { out.push({ ch: ' ', w: size * 0.5 }); r.next(); r.next(); continue; }
      f = RANSOM_POOL[Math.floor(r.next() * RANSOM_POOL.length)];
      k = 0.86 + r.next() * 0.28;
      w = measure(ch, f, size * k) + size * 0.3;
      out.push({ ch: ch, face: f, k: k, w: w });
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* geometry                                                            */
  /* ------------------------------------------------------------------ */

  function lines(p) { return String(p.text || '').split('\n'); }
  function textBox(p) {
    var s = num(p.size, 40), ls = lines(p), st = PAD[p.style] ? p.style : 'marker', pad = PAD[st], wmax = 0, i, lw;
    for (i = 0; i < ls.length; i++) {
      if (st === 'ransom') lw = ransomLetters(ls[i], s, p.id || '').reduce(function (a, b) { return a + b.w; }, 0);
      else lw = measure(ls[i], p.font, s);
      if (lw > wmax) wmax = lw;
    }
    var lead = st === 'ransom' ? s * 1.5 : s * LH, ch = s + (ls.length - 1) * lead + s * 0.24;
    return { w: Math.max(4, wmax + 2 * pad[0] * s), h: ch + 2 * pad[1] * s, cw: wmax, lead: lead };
  }
  function cutOf(id) { var L = SB.Cutouts || [], i; for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  /** the piece's size before it is turned: { w, h } */
  function box(p) {
    if (!p) return { w: 0, h: 0 };
    if (p.type === 'text') return textBox(p);
    if (p.type === 'cut') { var k = cutOf(p.cut), w = num(p.w, 300), e = p.style === 'print' ? 16 : 0; return { w: w, h: (w - e) * (k ? k.h / k.w : 1.3) + e }; }
    if (p.type === 'tape') return { w: num(p.w, 200), h: num(p.size, 40) };
    var sz = num(p.size, 160);
    return { w: sz, h: sz * (SHAPE_H[p.style] || 1) };
  }
  function toWorld(p, lx, ly) { var a = num(p.rot, 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [p.x + lx * c - ly * s, p.y + lx * s + ly * c]; }
  function toLocal(p, x, y) { var a = -num(p.rot, 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), dx = x - p.x, dy = y - p.y; return [dx * c - dy * s, dx * s + dy * c]; }
  function corners(p) { var b = box(p), w = b.w / 2, h = b.h / 2; return [toWorld(p, -w, -h), toWorld(p, w, -h), toWorld(p, w, h), toWorld(p, -w, h)]; }
  function aabb(p) {
    var c = corners(p);
    return { x0: Math.min(c[0][0], c[1][0], c[2][0], c[3][0]), y0: Math.min(c[0][1], c[1][1], c[2][1], c[3][1]),
             x1: Math.max(c[0][0], c[1][0], c[2][0], c[3][0]), y1: Math.max(c[0][1], c[1][1], c[2][1], c[3][1]) };
  }
  function inside(p, x, y, slop) { var l = toLocal(p, x, y), b = box(p), s = slop || 0; return Math.abs(l[0]) <= b.w / 2 + s && Math.abs(l[1]) <= b.h / 2 + s; }
  function list(paste) { return paste && Array.isArray(paste.pieces) ? paste.pieces : []; }

  /** hitTest(paste, x, y, slop): the top piece under a point of the sheet, or null */
  function hitTest(paste, x, y, slop) {
    var P = list(paste), i;
    for (i = P.length - 1; i >= 0; i--) if (inside(P[i], x, y, slop || 0)) return P[i].id;
    return null;
  }

  /** coverage(paste, i): the share of piece i hidden under pieces pasted after it (tape is see-through), and the
   *  share of it on the sheet */
  function coverage(paste, i) {
    var P = list(paste), p = P[i], b, gx, gy, n = 0, cov = 0, on = 0, pt, j;
    if (!p) return { covered: 1, on: 0 };
    b = box(p);
    for (gx = 0; gx < 7; gx++) for (gy = 0; gy < 5; gy++) {
      pt = toWorld(p, (gx / 6 - 0.5) * b.w * 0.9, (gy / 4 - 0.5) * b.h * 0.9);
      n++;
      if (pt[0] >= 0 && pt[0] <= W && pt[1] >= 0 && pt[1] <= H) on++;
      for (j = i + 1; j < P.length; j++) { if (P[j].type !== 'tape' && inside(P[j], pt[0], pt[1], 0)) { cov++; break; } }
    }
    return { covered: cov / n, on: on / n };
  }
  /** readable(paste, i): a text piece big enough, on the sheet, not half buried, in an ink that shows on the paper */
  function readable(paste, i) {
    var p = list(paste)[i], c;
    if (!p || p.type !== 'text' || !String(p.text || '').trim()) return false;
    if (num(p.size, 0) < MIN_READ || !inks(paste).ok) return false;
    c = coverage(paste, i);
    return c.on >= 0.7 && c.covered < 0.5;
  }

  /* ------------------------------------------------------------------ */
  /* the facts                                                           */
  /* ------------------------------------------------------------------ */

  function touring(spec) { return ((spec && spec.billing) || []).filter(function (b) { return b.touring; }); }
  function agesNeeded(spec) { return !!(spec && spec.ages && spec.ages !== 'ALL'); }
  function houseRoom(spec) { return !!(spec && spec.room && HOUSE[spec.room.kind]); }
  /** needs(spec): the facts this show's flyer has to carry, in checklist order */
  function needs(spec) {
    return FACTS.filter(function (k) {
      if (k === 'from') return touring(spec).length > 0;
      if (k === 'ages') return agesNeeded(spec);
      if (k === 'rules') return houseRoom(spec);
      return true;
    });
  }
  function low(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' '); }
  /* the facts a free scrap's own words name */
  function freeFacts(text, spec) {
    var t = low(text), out = {}, d = spec && spec.date;
    if (!spec || !t) return out;
    if (spec.room && spec.room.name && t.indexOf(low(spec.room.name)) >= 0) out.venue = true;
    if (d && t.indexOf(low(d.mon)) >= 0 && new RegExp('(^|\\D)' + d.d + '(\\D|$)').test(t)) out.date = true;
    if (/\bdoors?\b/.test(t)) out.doors = true;
    if (/\bmusic\b|\bbands? at\b|\bstarts?\b|\bfirst band\b/.test(t)) out.music = true;
    if (spec.price && spec.price.text && t.indexOf(low(spec.price.text)) >= 0) out.price = true;
    if (/\$\s?\d|\bfree\b|\bdonation\b/.test(t)) out.price = true;
    if (/\b(18|21)\s?\+|\ball ages\b|\bover 21\b|\bover 18\b/.test(t)) out.ages = true;
    if (/\brespect\b|\bneighbou?rs\b|\bbe cool\b|\bkeep it down\b/.test(t)) out.rules = true;
    touring(spec).forEach(function (b) { if (b.home && t.indexOf(low(b.home).split(',')[0]) >= 0) out.from = true; });
    out.bandIdx = [];
    (spec.billing || []).forEach(function (b, i) { if (b.name && t.indexOf(low(b.name)) >= 0) out.bandIdx.push(i); });
    return out;
  }
  /** info(paste, show, spec) -> { bands, from, venue, date, doors, music, price, ages, rules } */
  function info(paste, show, spec) {
    var out = {}, P = list(paste), bandsSeen = {}, n = 0, i, p, ff;
    if (!spec && show && show.billing) spec = show;
    n = spec && spec.billing ? spec.billing.length : (show && show.bill && show.bill.slots ? show.bill.slots.length : 0);
    FACTS.forEach(function (k) { out[k] = false; });
    for (i = 0; i < P.length; i++) {
      p = P[i];
      if (p.type !== 'text' || !readable(paste, i)) continue;
      if (p.role === 'bands') {
        if (p.band == null) out.bands = true;
        else bandsSeen[p.band] = true;
      } else if (p.role === 'free' || p.role === 'presenter') {
        ff = freeFacts(p.text, spec);
        Object.keys(ff).forEach(function (k) { if (k === 'bandIdx') ff[k].forEach(function (b) { bandsSeen[b] = true; }); else out[k] = true; });
      } else if (out.hasOwnProperty(p.role)) out[p.role] = true;
    }
    if (!out.bands) {
      var got = Object.keys(bandsSeen).length;
      out.bands = n > 0 ? got >= n : got > 0;
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* the tray's scraps                                                   */
  /* ------------------------------------------------------------------ */

  function up(s) { return String(s || '').toUpperCase(); }
  function clockAt(min) { return SB.time && SB.time.clock ? SB.time.clock(min) : String(Math.floor(min / 60) % 12 || 12); }
  /** half an hour after a doors time written as a clock ("7", "7:15"): the first set when none is set yet */
  function halfPast(doors) {
    var m = /^\s*(\d{1,2})(?::(\d{2}))?/.exec(String(doors || '')), h;
    if (!m) return '8';
    h = +m[1]; if (h < 12) h += 12;
    return clockAt(h * 60 + (+m[2] || 0) + 30);
  }
  /** scraps(spec, show): the ready-worded pieces for the tray. needed: this show's flyer has to carry it. */
  function scraps(spec, show) {
    var out = [], bill = (spec && spec.billing) || [], tour = touring(spec), d = spec && spec.date, doors, music, need = {};
    needs(spec).forEach(function (k) { need[k] = true; });
    function add(key, role, text, o) { if (!String(text || '').trim()) return; out.push(Object.assign({ key: key, role: role, text: String(text).slice(0, MAX_TEXT), needed: !!need[role] }, o || {})); }
    if (spec && spec.presenter) add('presenter', 'presenter', /\bpresents\s*$/i.test(String(spec.presenter).trim()) ? up(String(spec.presenter).trim()) : fill(WORDS.presents, { name: up(spec.presenter) }), { needed: false });
    if (bill.length) add('bands', 'bands', bill.map(function (b) { return up(b.name); }).join('\n'), { stack: true });
    if (bill.length > 1) bill.forEach(function (b, i) { add('band' + i, 'bands', up(b.name), { band: i, needed: false }); });
    tour.forEach(function (b, i) {
      if (!b.home) return;
      add('from' + i, 'from', fill(tour.length > 1 ? WORDS.fromBand : WORDS.fromOne, { name: up(b.name), home: up(b.home) }));
    });
    if (spec && spec.room && spec.room.name) add('venue', 'venue', up(spec.room.name) + (spec.room.address ? '\n' + up(spec.room.address) : ''));
    if (d) add('date', 'date', fill(WORDS.date, { dow: d.dow, mon: d.mon, d: d.d }));
    /* the doors time comes from the show (the field the night reads), then the spec, and only then a plain 7 */
    doors = show && show.bill && typeof show.bill.doors === 'number' && isFinite(show.bill.doors) && SB.time && SB.time.clock ? SB.time.clock(show.bill.doors) : (spec && spec.doors ? spec.doors : '7');
    add('doors', 'doors', fill(WORDS.doors, { t: doors }));
    /* the first set's time comes from the spec alone (no show), so the tray and LAY IT OUT FOR ME always say the same time */
    music = spec && spec.times && spec.times.length ? spec.times[0] : halfPast(spec && spec.doors);
    add('music', 'music', fill(WORDS.music, { t: music }));
    if (spec && spec.price && spec.price.text) add('price', 'price', up(spec.price.text) + (spec.price.noOneTurned ? '\n' + WORDS.noOne : ''));
    if (agesNeeded(spec)) add('ages', 'ages', up(spec.agesText || (spec.ages + '+')));
    else add('allAges', 'ages', WORDS.allAges, { needed: false });
    var rl = (spec && spec.rules ? [up(spec.rules)] : []).concat(WORDS.rules);
    rl.forEach(function (t, i) { add('rules' + i, 'rules', t, { needed: !!need.rules && i === 0, choice: i }); });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* making and placing pieces                                           */
  /* ------------------------------------------------------------------ */

  function dominant(spec) {
    var F = (spec && spec.families) || {}, best = 'FAST', k;
    for (k in F) if (F[k] > (F[best] || 0)) best = k;
    return best;
  }
  function headFace(spec) { var f = FAM_FACE[dominant(spec)] || 'f:bebas-neue'; return f; }
  var LOOK = { bands: ['marker', 96], from: ['marker', 34], venue: ['typed', 40], date: ['marker', 70], doors: ['typed', 34], music: ['typed', 34],
               price: ['typed', 36], ages: ['stamp', 40], rules: ['label', 26], presenter: ['typed', 28], free: ['marker', 40] };
  var LOOK_FACE = { from: 'f:permanent-marker', venue: 'typewriter', date: 'block', doors: 'typewriter', music: 'typewriter', price: 'typewriter',
                    ages: 'ui:heavy', rules: 'ui:type', presenter: 'typewriter', free: 'f:permanent-marker' };
  function newId(paste) {
    var n = 0;
    list(paste).forEach(function (p) { var m = /^p(\d+)$/.exec(p.id || ''); if (m && +m[1] >= n) n = +m[1] + 1; });
    return 'p' + n;
  }
  /** piece(scrap, spec, o): a new text piece for a tray scrap (o: font, style, size, rot, id) */
  function piece(sc, spec, o) {
    o = o || {};
    var role = ROLES.indexOf(sc.role) >= 0 ? sc.role : 'free', lk = LOOK[role] || LOOK.free, p;
    p = { id: o.id || 'p0', type: 'text', role: role, text: String(sc.text || '').slice(0, MAX_TEXT),
          font: o.font || (role === 'bands' ? headFace(spec) : LOOK_FACE[role] || 'typewriter'), style: o.style || lk[0],
          size: num(o.size, sc.stack ? 64 : lk[1]), x: W / 2, y: H / 2, rot: num(o.rot, 0), w: null };
    if (sc.band != null) p.band = sc.band;
    return fitWidth(p);
  }
  /** fitWidth(p): the piece's size reduced until it (turned as it is) sits inside the sheet's margins; returns p */
  function fitWidth(p) {
    var lim = W - 70, i, b, a, c, s, bw;
    for (i = 0; i < 12; i++) {
      b = box(p); a = Math.abs(num(p.rot, 0)) * Math.PI / 180; c = Math.cos(a); s = Math.sin(a); bw = b.w * c + b.h * s;
      if (bw <= lim || p.size <= 8) break;
      p.size = Math.max(8, Math.floor(p.size * lim / bw * 0.98));
    }
    return p;
  }
  function overlaps(a, b) { return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; }
  /** place(paste, piece): the first spot where the piece touches no text already on the sheet (centre if none) */
  function place(paste, p) {
    var b = box(p), texts = list(paste).filter(function (q) { return q.type === 'text' && q.id !== p.id; }).map(aabb), y, xi, xs = [W / 2, W / 2 - 170, W / 2 + 170, W / 2 - 300, W / 2 + 300], a;
    for (y = b.h / 2 + 34; y <= H - b.h / 2 - 34; y += 26) {
      for (xi = 0; xi < xs.length; xi++) {
        if (xs[xi] - b.w / 2 < 24 || xs[xi] + b.w / 2 > W - 24) continue;
        p.x = xs[xi]; p.y = y; a = aabb(p);
        if (!texts.some(function (t) { return overlaps(a, t); })) return p;
      }
    }
    p.x = W / 2; p.y = H / 2;
    return p;
  }
  /** add(paste, piece, at): puts the piece on the sheet (a copy of the sheet is not made: the caller owns it) */
  function add(paste, p, at) {
    var P = paste.pieces = list(paste), i;
    if (P.length >= MAX_PIECES) return null;
    p.id = newId(paste);
    if (at) { p.x = clamp(at.x, 0, W); p.y = clamp(at.y, 0, H); } else if (p.type === 'text') place(paste, p);
    if (p.type === 'cut' || p.type === 'shape') {
      for (i = 0; i < P.length; i++) if (P[i].type === 'text') break;
      P.splice(i, 0, p);
    } else P.push(p);
    return p;
  }
  /** empty(paper, ink): a blank sheet */
  function empty(paper, ink) { return { v: 1, paper: PAPER0[paper] ? paper : 'copyWhite', ink: INK0[ink] ? ink : 'toner', pieces: [] }; }
  /** clean(paste): a sheet safe to keep (known fields, numbers in range, at most MAX_PIECES) */
  function clean(paste) {
    var out = empty(paste && paste.paper, paste && paste.ink);
    list(paste).slice(0, MAX_PIECES).forEach(function (p) {
      if (!p || ['text', 'cut', 'tape', 'shape'].indexOf(p.type) < 0) return;
      var q = { id: String(p.id || newId(out)), type: p.type, x: clamp(num(p.x, W / 2), -200, W + 200), y: clamp(num(p.y, H / 2), -200, H + 200),
                rot: clamp(num(p.rot, 0), -180, 180) };
      if (p.type === 'text') {
        q.role = ROLES.indexOf(p.role) >= 0 ? p.role : 'free'; q.text = String(p.text || '').slice(0, MAX_TEXT); q.font = String(p.font || 'typewriter');
        q.size = clamp(num(p.size, 40), 6, 420); q.style = STYLES.indexOf(p.style) >= 0 ? p.style : 'marker';
        if (typeof p.band === 'number') q.band = p.band;
        q.x = clamp(num(p.x, W / 2), -200, W + 200); fitWidth(q);
      } else if (p.type === 'cut') { q.cut = String(p.cut || ''); q.w = clamp(num(p.w, 300), 30, 1600); q.style = CUT_LOOKS.indexOf(p.style) >= 0 ? p.style : 'cut'; q.flip = !!p.flip; }
      else if (p.type === 'tape') { q.w = clamp(num(p.w, 200), 30, 1200); q.size = clamp(num(p.size, 40), 12, 160); }
      else { q.style = SHAPES.indexOf(p.style) >= 0 ? p.style : 'burst'; q.size = clamp(num(p.size, 160), 20, 1200); }
      out.pieces.push(q);
    });
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* LAY IT OUT FOR ME                                                   */
  /* ------------------------------------------------------------------ */

  /* the arrangements: rows and columns of cells sharing the sheet by weight; a cell names a scrap key (band0 is the
   * headliner alone, bandsRest the others one per row, bands the whole bill stacked, pic the picture, frees the
   * player's own words) */
  function arrangement(n, hf) {
    var T = 'typewriter';
    switch (n % 4) {
      case 1: return { rows: [
        { key: 'pic', wt: 3 },
        { key: 'bands', wt: 2.6, style: 'marker', font: hf },
        { key: 'from', wt: 0.45, style: 'marker', font: 'f:permanent-marker', rot: -2 },
        { key: 'date', wt: 0.8, style: 'cut', font: 'f:archivo-black' },
        { key: 'venue', wt: 0.7, style: 'typed', font: T },
        { cols: [{ key: 'doors', style: 'typed', font: T }, { key: 'music', style: 'typed', font: T }], wt: 0.42 },
        { key: 'price', wt: 0.5, style: 'typed', font: T, rot: 1 },
        { cols: [{ key: 'ages', style: 'stamp', font: 'ui:heavy' }, { key: 'rules', wt: 2, style: 'label', font: 'ui:type' }], wt: 0.42 },
        { key: 'presenter', wt: 0.36, style: 'marker', font: T },
        { key: 'frees', wt: 0.5 }] };
      case 2: return { rows: [
        { cols: [
          { rows: [{ key: 'presenter', wt: 0.4, style: 'typed', font: T, rot: -1.5 },
                   { key: 'band0', wt: 1.8, style: 'ransom', rot: -2.5 },
                   { key: 'bandsRest', wt: 1.5, style: 'cut', font: 'f:oswald', alt: 2.5 },
                   { key: 'from', wt: 0.45, style: 'marker', font: 'f:permanent-marker', rot: 2 }], wt: 1.35 },
          { rows: [{ key: 'pic', wt: 2.3, rot: 3 }, { key: 'date', wt: 0.9, style: 'stamp', font: 'f:black-ops-one', rot: 4 }], wt: 1 }], wt: 4 },
        { key: 'venue', wt: 0.6, style: 'typed', font: T, rot: -1 },
        { cols: [{ key: 'doors', style: 'typed', font: T, rot: 1 }, { key: 'music', style: 'typed', font: T, rot: -1 }], wt: 0.42 },
        { key: 'price', wt: 0.48, style: 'typed', font: T, rot: 1.5 },
        { cols: [{ key: 'ages', style: 'label', font: 'ui:heavy' }, { key: 'rules', wt: 2, style: 'marker', font: 'f:permanent-marker', rot: -1 }], wt: 0.45 },
        { key: 'frees', wt: 0.5 }] };
      case 3: return { rows: [
        { cols: [
          { rows: [{ key: 'date', wt: 1.5, style: 'marker', font: hf }, { key: 'venue', wt: 0.9, style: 'typed', font: T },
                   { cols: [{ key: 'doors', style: 'typed', font: T }, { key: 'music', style: 'typed', font: T }], wt: 0.5 }], wt: 1.2 },
          { key: 'pic', wt: 1, rot: -2 }], wt: 2.3 },
        { key: 'band0', wt: 1.5, style: 'cut', font: hf },
        { key: 'bandsRest', wt: 1.3, style: 'marker', font: 'f:oswald' },
        { key: 'from', wt: 0.42, style: 'marker', font: 'f:permanent-marker', rot: -2 },
        { cols: [{ key: 'price', style: 'typed', font: T }, { key: 'ages', style: 'stamp', font: 'ui:heavy' }], wt: 0.5 },
        { key: 'rules', wt: 0.4, style: 'label', font: 'ui:type' },
        { key: 'presenter', wt: 0.36, style: 'typed', font: T },
        { key: 'frees', wt: 0.5 }] };
      default: return { rows: [
        { key: 'presenter', wt: 0.4, style: 'typed', font: T },
        { key: 'band0', wt: 2, style: 'marker', font: hf },
        { key: 'bandsRest', wt: 1.2, style: 'marker', font: 'f:oswald' },
        { key: 'from', wt: 0.45, style: 'marker', font: 'f:permanent-marker', rot: -3 },
        { key: 'pic', wt: 2.3 },
        { cols: [{ key: 'date', wt: 1.4, style: 'cut', font: 'block' }, { rows: [{ key: 'doors', style: 'typed', font: T }, { key: 'music', style: 'typed', font: T }], wt: 0.9 }], wt: 1 },
        { key: 'venue', wt: 0.75, style: 'typed', font: T },
        { cols: [{ key: 'price', style: 'typed', font: T }, { key: 'ages', style: 'stamp', font: 'ui:heavy' }], wt: 0.55 },
        { key: 'rules', wt: 0.42, style: 'label', font: 'ui:type' },
        { key: 'frees', wt: 0.5 }] };
    }
  }
  /* largest letters per role when laid out (so the doors time is never as big as the band) */
  var MAXSIZE = { bands: 210, date: 120, venue: 64, from: 46, doors: 50, music: 50, price: 54, ages: 54, rules: 34, presenter: 34, free: 56 };

  /** the text of a piece split over `n` lines of about the same length, breaking between words (G38: a long "from" line wraps rather than shrinks) */
  function wrapTo(text, n) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' '), total = words.join(' ').length, out = [], cur = '', i, goal;
    if (n < 2 || words.length < n) return words.join(' ');
    for (i = 0; i < words.length; i++) {
      goal = total * (out.length + 1) / n;
      if (cur && out.length < n - 1 && (cur + ' ' + words[i]).length > goal && (words.length - i) >= (n - out.length - 1)) { out.push(cur); cur = words[i]; }
      else cur = cur ? cur + ' ' + words[i] : words[i];
    }
    out.push(cur);
    return out.join('\n');
  }
  /* the size a laid-out line may drop to before it is wrapped on a second line: a little over what can be read */
  var WRAP_BELOW = MIN_READ + 6;   // move to config
  function fitText(p, r, align, wrap) {
    var t, b, a = Math.abs(num(p.rot, 0)) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), bw, bh, k, best, n, txt0 = p.text;
    function size() {
      t = Object.assign({}, p, { size: 100 }); b = box(t); bw = b.w * c + b.h * s; bh = b.w * s + b.h * c; k = Math.min(r.w / bw, r.h / bh) * 0.96;
      return Math.max(4, Math.floor(Math.min(100 * k, MAXSIZE[p.role] || 80) * 10) / 10);
    }
    p.size = size();
    /* laid out by the game (never the player's own words): a line that would come out too small to read goes onto more lines instead */
    if (wrap && p.size < WRAP_BELOW && String(p.text || '').indexOf('\n') < 0) {
      best = { size: p.size, text: txt0 };
      for (n = 2; n <= 4 && best.size < WRAP_BELOW; n++) {
        p.text = wrapTo(txt0, n);
        if (p.text.indexOf('\n') < 0) break;
        k = size();
        if (k > best.size) best = { size: k, text: p.text };
      }
      p.text = best.text; p.size = best.size;
    }
    b = box(p); bw = b.w * c + b.h * s;
    p.x = align === 'l' ? r.x + bw / 2 : align === 'r' ? r.x + r.w - bw / 2 : r.x + r.w / 2;
    p.y = r.y + r.h / 2;
    return p;
  }
  function fitCut(p, r) {
    var k = cutOf(p.cut), ratio = k ? k.h / k.w : 1.3, a = Math.abs(num(p.rot, 0)) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a),
        sc = Math.min(r.w / (c + ratio * s), r.h / (s + ratio * c)) * 0.94;
    p.w = Math.max(40, Math.floor(sc)); p.x = r.x + r.w / 2; p.y = r.y + r.h / 2;
    return p;
  }
  function pickPicture(spec, n, keep) {
    if (keep) return keep;
    var L = (SB.Cutouts || []).filter(function (c) { return PIC_ROLES.indexOf(c.role) >= 0; });
    if (!L.length) return null;
    return L[hash(((spec && spec.seed) || 'pu') + ':' + n) % L.length].id;
  }

  /** G38: a sheet whose ink does not show on its paper gets an ink that does, so LAY IT OUT FOR ME never prints words nobody can read.
   *  The ink the player picked stays when it reads; the first of these that reads takes its place when it does not. */
  var SAFE_INKS = ['toner', 'ballpointBlue', 'fireRed', 'brick', 'bayouTeal', 'oliveDrab', 'copyGray'];
  function readableSheet(sheet) {
    var i;
    if (inks(sheet).ok) return sheet;
    for (i = 0; i < SAFE_INKS.length; i++) if (colors().inks[SAFE_INKS[i]] && inkOk(SAFE_INKS[i], sheet.paper)) { sheet.ink = SAFE_INKS[i]; return sheet; }
    return sheet;
  }

  /** autoLayout(paste, spec, n): a new sheet with every needed scrap laid out sanely (n: which arrangement) */
  function autoLayout(paste, spec, n) {
    n = Math.max(0, Math.floor(num(n, 0)));
    var first = layoutOnce(paste, spec, n), k, alt, nd = needs(spec);
    function whole(sh) { var inf = info(sh, null, spec); return nd.every(function (f) { return inf[f]; }); }
    if (whole(first)) return first;
    for (k = 1; k < 4; k++) { alt = layoutOnce(paste, spec, n + k); if (whole(alt)) return alt; }
    return first;
  }
  /** openSheet(saved, made, spec, paper, ink): the sheet the craft mat opens on. The saved sheet when there is one; for a
   *  flyer that was made without one (laid out from the to-do list) the laid-out sheet, never an empty one (round 4
   *  recheck R3); a plain empty sheet only when no flyer was made yet. */
  function openSheet(saved, made, spec, paper, ink) {
    var base;
    if (saved) return clean(saved);
    base = empty(paper, ink);
    return made && spec ? autoLayout(base, spec, 0) : base;
  }
  function layoutOnce(paste, spec, n) {
    var base = readableSheet(empty(paste && paste.paper, paste && paste.ink)), sc = scraps(spec, null), by = {}, bill = (spec && spec.billing) || [], hf = headFace(spec),
        oldCut = list(paste).filter(function (p) { return p.type === 'cut'; })[0], frees = list(paste).filter(function (p) { return p.type === 'text' && p.role === 'free'; }),
        cells = [], need = {}, picId, texts = [], pics = [], tapes = [];
    needs(spec).forEach(function (k) { need[k] = true; });
    sc.forEach(function (s) { if (!by[s.key]) by[s.key] = s; });
    /* the scrap behind each cell key */
    var have = {
      presenter: by.presenter || null, bands: by.bands || null,
      band0: bill.length > 1 ? by.band0 : by.bands, from: by.from0 || null, venue: by.venue || null, date: by.date || null,
      doors: by.doors || null, music: by.music || null, price: by.price || null,
      ages: need.ages ? by.ages : (n % 2 ? by.allAges : null), rules: need.rules ? by.rules0 : null
    };
    picId = pickPicture(spec, n, oldCut ? oldCut.cut : null);
    /* the "from <town>" scrap goes directly under the touring band's own name, not under the last band on the bill */
    function weave(tree) {
      var ti = -1, fromNode = null, placed = false, top;
      bill.forEach(function (b, i) { if (ti < 0 && b.touring && b.home) ti = i; });
      if (ti < 0 || !by.from0) return tree;
      function strip(node) {
        var k = node.rows ? 'rows' : node.cols ? 'cols' : null, out = [];
        if (!k) return node;
        node[k].forEach(function (c) { if (c.key === 'from' && !fromNode) fromNode = c; else out.push(strip(c)); });
        node[k] = out;
        return node;
      }
      function group(node, first) {
        var rows = [], i;
        for (i = first; i < bill.length; i++) {
          rows.push(Object.assign({}, node, { key: 'band' + i, wt: 1, rot: node.alt ? (i % 2 ? node.alt : -node.alt) : node.rot }));
          if (i === ti && fromNode) { rows.push(fromNode); placed = true; }
        }
        return { rows: rows, wt: node.wt };
      }
      function expand(node) {
        var k = node.rows ? 'rows' : node.cols ? 'cols' : null, out = [];
        if (!k) return node;
        node[k].forEach(function (c) {
          if (c.key === 'bandsRest' && bill.length > 1) { out.push(group(c, 1)); return; }
          if (c.key === 'bands' && bill.length > 1) { out.push(group(c, 0)); return; }
          out.push(expand(c));
          if (fromNode && !placed && ti === 0 && (c.key === 'band0' || (c.key === 'bands' && bill.length === 1))) { out.push(fromNode); placed = true; }
        });
        node[k] = out;
        return node;
      }
      top = strip(tree);
      /* the touring band is not the headliner: its row comes from the group; the headliner's insert is only for band 0 */
      expand(top);
      if (!placed && fromNode && top.rows) top.rows.splice(1, 0, fromNode);
      return top;
    }
    function present(node) {
      if (/^band\d+$/.test(node.key || '')) return node.key === 'band0' ? !!have.band0 : !!by[node.key];
      if (node.rows || node.cols) return (node.rows || node.cols).some(present);
      if (node.key === 'pic') return !!picId;
      if (node.key === 'bandsRest') return bill.length > 1;
      if (node.key === 'frees') return frees.length > 0;
      return !!have[node.key];
    }
    function build(node, r) {
      var kids, horiz, gap, tot, avail, pos;
      if (node.key === 'bandsRest') node = { rows: bill.slice(1).map(function (b, i) { return Object.assign({}, node, { key: 'band' + (i + 1), rot: node.alt ? (i % 2 ? node.alt : -node.alt) : node.rot }); }) };
      if (node.key === 'frees') node = { rows: frees.map(function (f, i) { return { key: 'free:' + i }; }) };
      if (node.rows || node.cols) {
        kids = (node.rows || node.cols).filter(function (k) { return k.key && /^(band\d+|free:\d+)$/.test(k.key) ? true : present(k); });
        if (!kids.length) return;
        horiz = !!node.cols; gap = horiz ? 22 : 14;
        tot = kids.reduce(function (a, k) { return a + (k.wt || 1); }, 0);
        avail = (horiz ? r.w : r.h) - gap * (kids.length - 1); pos = horiz ? r.x : r.y;
        kids.forEach(function (k) {
          var len = avail * (k.wt || 1) / tot;
          build(k, horiz ? { x: pos, y: r.y, w: len, h: r.h } : { x: r.x, y: pos, w: r.w, h: len });
          pos += len + gap;
        });
        return;
      }
      cells.push({ node: node, rect: r });
    }
    build(weave(arrangement(n, hf)), { x: 44, y: 40, w: W - 88, h: H - 80 });
    cells.forEach(function (cell) {
      var nd = cell.node, r = cell.rect, sc0, p, m;
      if (nd.key === 'pic') {
        p = { id: 'x', type: 'cut', cut: picId, w: 300, x: 0, y: 0, rot: num(nd.rot, 0), style: oldCut ? oldCut.style : 'cut', flip: oldCut ? !!oldCut.flip : false };
        pics.push(fitCut(p, r));
        return;
      }
      m = /^free:(\d+)$/.exec(nd.key);
      if (m) { p = copy(frees[+m[1]]); p.rot = 0; texts.push(fitText(p, r, null)); return; }
      sc0 = /^band\d+$/.test(nd.key) && bill.length > 1 ? by[nd.key] : have[nd.key];
      if (!sc0) return;
      p = piece(sc0, spec, { font: nd.font || (sc0.role === 'bands' ? hf : null), style: nd.style, rot: nd.rot });
      if (nd.style === 'ransom') p.font = hf;
      texts.push(fitText(p, r, nd.align || null, true));
    });
    pics.forEach(function (p) {
      var b = box(p), rr = rng('tape:' + n + ':' + p.cut);
      [[-1, -1], [1, -1]].forEach(function (s, i) {
        var w = clamp(b.w * 0.32, 60, 150), at = toWorld(p, s[0] * (b.w / 2 - w * 0.25), s[1] * b.h / 2);
        tapes.push({ id: 'x', type: 'tape', w: w, size: clamp(w * 0.28, 22, 40), x: at[0], y: at[1], rot: num(p.rot, 0) + (i ? 38 : -38) + rr.range(-6, 6) });
      });
    });
    pics.concat(texts, tapes).forEach(function (p) { p.id = newId(base); base.pieces.push(p); });
    return base;
  }

  /* ------------------------------------------------------------------ */
  /* drawing                                                             */
  /* ------------------------------------------------------------------ */

  function mk(w, h) {
    var c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(Math.max(1, w), Math.max(1, h)) : document.createElement('canvas');
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    return c;
  }
  var SPR = new Map(), SPR_MAX = 120;
  function sprKey(p, scale) { return [p.id, p.type, p.text, p.font, p.size, p.w, p.style, p.cut, p.flip ? 1 : 0, Math.round(scale * 100)].join('|'); }

  function jagRect(c, x, y, w, h, r, amp, steps) {
    var i, t;
    c.beginPath();
    for (i = 0; i <= steps; i++) { t = i / steps; c[i ? 'lineTo' : 'moveTo'](x + w * t, y + r.range(-amp, amp)); }
    for (i = 0; i <= 3; i++) { t = i / 3; c.lineTo(x + w + r.range(-amp, amp), y + h * t); }
    for (i = steps; i >= 0; i--) { t = i / steps; c.lineTo(x + w * t, y + h + r.range(-amp, amp)); }
    for (i = 3; i >= 0; i--) { t = i / 3; c.lineTo(x + r.range(-amp, amp), y + h * t); }
    c.closePath();
  }
  /* one line of letters, baseline at y, from x */
  function letters(c, text, id, x, y, size, ink, ground, seed, need) {
    var f = face(id);
    if (f.font && !fontReady(id)) need.push('font:' + id);
    if (f.kind === 'drawn') { SB.Skeleton.draw(c, text, x, y, size, id, { rng: rng('sk:' + seed + text), ink: ink, paper: ground }); return; }
    c.font = cssFont(f, size / f.cap); c.fillStyle = ink; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillText(text, x, y);
  }
  function paintText(c, p, need) {
    var b = textBox(p), s = num(p.size, 40), st = PAD[p.style] ? p.style : 'marker', pad = PAD[st], ls = lines(p), r = rng('t:' + p.id + p.text), x0 = -b.w / 2, y0 = -b.h / 2,
        ink = '#111', ground = '#fff', i, base, lw, j, L, xx;
    if (st === 'typed') {
      jagRect(c, x0 + 2.2, y0 + 2.6, b.w, b.h, r, 0.8, 4); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill();
      jagRect(c, x0, y0, b.w, b.h, r, 0.8, 4); c.fillStyle = '#fff'; c.fill();
    } else if (st === 'cut') {
      jagRect(c, x0, y0, b.w, b.h, r, Math.max(1.5, s * 0.05), Math.max(6, Math.round(b.w / 22))); c.fillStyle = '#141414'; c.fill();
      ink = '#fff'; ground = '#141414';
    } else if (st === 'label') {
      var rad = Math.min(b.h / 2, s * 0.3);
      c.beginPath(); c.moveTo(x0 + rad, y0); c.lineTo(x0 + b.w - rad, y0); c.quadraticCurveTo(x0 + b.w, y0, x0 + b.w, y0 + rad); c.lineTo(x0 + b.w, y0 + b.h - rad);
      c.quadraticCurveTo(x0 + b.w, y0 + b.h, x0 + b.w - rad, y0 + b.h); c.lineTo(x0 + rad, y0 + b.h); c.quadraticCurveTo(x0, y0 + b.h, x0, y0 + b.h - rad);
      c.lineTo(x0, y0 + rad); c.quadraticCurveTo(x0, y0, x0 + rad, y0); c.closePath();
      c.fillStyle = '#161616'; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = Math.max(1, s * 0.05);
      c.beginPath(); c.moveTo(x0 + rad, y0 + s * 0.12); c.lineTo(x0 + b.w - rad, y0 + s * 0.12); c.stroke();
      ink = '#f2f2f2'; ground = '#161616';
    }
    for (i = 0; i < ls.length; i++) {
      base = y0 + pad[1] * s + s + i * b.lead;
      if (st === 'ransom') {
        L = ransomLetters(ls[i], s, p.id || '');
        lw = L.reduce(function (a, q) { return a + q.w; }, 0);
        xx = -lw / 2;
        for (j = 0; j < L.length; j++) {
          var q = L[j];
          if (q.ch !== ' ') {
            var rr = rng('rl:' + p.id + i + ':' + j), kind = Math.floor(rr.next() * 3), sz = s * q.k, gw = q.w - s * 0.06, gh = sz * 1.38;
            c.save(); c.translate(xx + q.w / 2, base - s * 0.5); c.rotate(rr.range(-0.13, 0.13));
            jagRect(c, -gw / 2, -gh / 2, gw, gh, rr, 1, 2);
            c.fillStyle = kind === 0 ? '#fff' : kind === 1 ? '#141414' : '#9a9a9a'; c.fill();
            c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke();
            var tw = measure(q.ch, q.face, sz);
            letters(c, q.ch, q.face, -tw / 2, sz * 0.5, sz, kind === 1 ? '#fff' : '#111', kind === 1 ? '#141414' : '#fff', p.id + j, need);
            c.restore();
          }
          xx += q.w;
        }
        continue;
      }
      lw = measure(ls[i], p.font, s);
      letters(c, ls[i], p.font, -lw / 2, base, s, ink, ground, p.id + ':' + i, need);
    }
    if (st === 'stamp') {
      c.strokeStyle = '#111'; c.lineWidth = Math.max(2, s * 0.09);
      c.strokeRect(x0 + s * 0.12, y0 + s * 0.12, b.w - s * 0.24, b.h - s * 0.24);
      c.lineWidth = Math.max(1, s * 0.035);
      c.strokeRect(x0 + s * 0.28, y0 + s * 0.28, b.w - s * 0.56, b.h - s * 0.56);
      /* the worn rubber: specks where the ink did not take */
      c.save(); c.globalCompositeOperation = 'destination-out';
      var nS = Math.round(b.w * b.h / 90), k;
      for (k = 0; k < nS; k++) { c.beginPath(); c.arc(x0 + r.next() * b.w, y0 + r.next() * b.h, r.range(0.4, Math.max(0.8, s * 0.05)), 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  }
  function paintCut(c, p, need) {
    var b = box(p), Sc = SB.Scenes, img = Sc && Sc.img ? Sc.img(p.cut) : null, e;
    if (!img) {
      need.push('cut:' + p.cut);
      c.fillStyle = '#d6d6d6'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      return;
    }
    if (p.style === 'print') {
      e = 8;
      c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, b.w, b.h);
      c.fillStyle = '#fff'; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
      c.fillStyle = '#777'; c.fillRect(-b.w / 2 + e, -b.h / 2 + e, b.w - 2 * e, b.h - 2 * e);
      c.save(); c.beginPath(); c.rect(-b.w / 2 + e, -b.h / 2 + e, b.w - 2 * e, b.h - 2 * e); c.clip();
      Sc.paste(c, p.cut, { x: 0, y: b.h / 2 - e, h: b.h - 2 * e, flip: !!p.flip, border: 0, contrast: 1.2, still: true });
      c.restore();
      return;
    }
    Sc.paste(c, p.cut, { x: 0, y: b.h / 2, h: b.h, flip: !!p.flip, border: p.style === 'bare' ? 0 : 7, contrast: 1.15, still: true });
  }
  function paintTape(c, p) {
    var b = box(p), r = rng('tape:' + p.id), x0 = -b.w / 2, y0 = -b.h / 2, i;
    c.beginPath(); c.moveTo(x0, y0);
    c.lineTo(x0 + b.w, y0);
    for (i = 1; i <= 5; i++) c.lineTo(x0 + b.w + r.range(-4, 4), y0 + b.h * i / 5);
    c.lineTo(x0, y0 + b.h);
    for (i = 4; i >= 1; i--) c.lineTo(x0 + r.range(-4, 4), y0 + b.h * i / 5);
    c.closePath();
    c.fillStyle = 'rgba(150,148,138,.5)'; c.fill();
  }
  function paintShape(c, p) {
    var b = box(p), w = b.w, h = b.h, i, a, rad, r = rng('sh:' + p.id);
    c.fillStyle = '#111'; c.strokeStyle = '#111';
    if (p.style === 'block') { jagRect(c, -w / 2, -h / 2, w, h, r, 1.5, 6); c.fill(); return; }
    if (p.style === 'ring') {
      c.lineWidth = Math.max(3, w * 0.05); c.lineCap = 'round'; c.beginPath();
      for (i = 0; i <= 60; i++) { a = i / 50 * Math.PI * 2 - 0.4; rad = 1 + (i / 60) * 0.07; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * (w / 2 - c.lineWidth) * rad, Math.sin(a) * (h / 2 - c.lineWidth) * rad); }
      c.stroke(); return;
    }
    if (p.style === 'arrow') {
      c.lineWidth = Math.max(4, h * 0.2); c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-w / 2 + c.lineWidth, h * 0.12); c.quadraticCurveTo(0, -h * 0.25, w / 2 - c.lineWidth, 0); c.stroke();
      c.beginPath(); c.moveTo(w / 2 - h * 0.55, -h * 0.38); c.lineTo(w / 2 - c.lineWidth * 0.6, 0); c.lineTo(w / 2 - h * 0.5, h * 0.36); c.stroke();
      return;
    }
    c.beginPath();
    for (i = 0; i < 28; i++) { a = i / 28 * Math.PI * 2; rad = (i % 2 ? 0.7 : 1) * r.range(0.92, 1.04); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * w / 2 * rad, Math.sin(a) * h / 2 * rad); }
    c.closePath(); c.fill();
  }
  /* one piece, drawn once at this scale and kept: { cv, ok } with the piece's centre at the canvas centre */
  function sprite(p, scale, need) {
    var key = sprKey(p, scale), hit = SPR.get(key), b, M = 16, cv, c, mine = [];
    if (hit) { SPR.delete(key); SPR.set(key, hit); return hit; }
    b = box(p);
    cv = mk(Math.ceil((b.w + 2 * M) * scale), Math.ceil((b.h + 2 * M) * scale));
    c = cv.getContext('2d');
    c.setTransform(scale, 0, 0, scale, cv.width / 2, cv.height / 2);
    try {
      if (p.type === 'text') paintText(c, p, mine);
      else if (p.type === 'cut') paintCut(c, p, mine);
      else if (p.type === 'tape') paintTape(c, p);
      else paintShape(c, p);
    } catch (e) { mine.push('err'); }
    hit = { cv: cv, ok: !mine.length };
    mine.forEach(function (x) { if (x !== 'err' && need.indexOf(x) < 0) need.push(x); });
    if (hit.ok) { SPR.set(key, hit); while (SPR.size > SPR_MAX) SPR.delete(SPR.keys().next().value); }
    return hit;
  }
  /* the sheet in grey: white ground, the pieces in their order */
  function compose(ctx, paste, scale, need) {
    var P = list(paste), i, p, s;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    for (i = 0; i < P.length; i++) {
      p = P[i];
      s = sprite(p, scale, need);
      ctx.setTransform(1, 0, 0, 1, p.x * scale, p.y * scale);
      ctx.rotate(num(p.rot, 0) * Math.PI / 180);
      ctx.drawImage(s.cv, -s.cv.width / 2, -s.cv.height / 2);
    }
    ctx.restore();
  }
  /* the grey sheet into ink on paper: the photocopier pass, or (while a piece is dragged) a quick tint */
  function ink(cv, paste, toner, seed) {
    var I = inks(paste), c = cv.getContext('2d');
    if (toner && SB.Scenes && typeof SB.Scenes.copier === 'function') {
      try { SB.Scenes.copier(cv, { paper: I.paper, ink: I.ink, cell: Math.max(2.2, cv.width / 230), contrast: 1.3, seed: seed }); return; } catch (e) { /* the tint below */ }
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (I.dark) {
      c.globalCompositeOperation = 'difference'; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = I.ink; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'lighter'; c.fillStyle = I.paper; c.fillRect(0, 0, cv.width, cv.height);
    } else {
      c.globalCompositeOperation = 'screen'; c.fillStyle = I.ink; c.fillRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = I.paper; c.fillRect(0, 0, cv.width, cv.height);
    }
    c.restore();
  }
  function fontsOf(paste) {
    var out = [];
    function want(id) { if (SB.Lettering && SB.Lettering.isFont && SB.Lettering.isFont(id) && out.indexOf(id) < 0) out.push(id); }
    list(paste).forEach(function (p) { if (p.type !== 'text') return; if (p.style === 'ransom') RANSOM_POOL.forEach(want); else want(p.font); });
    return out;
  }
  function load(items, cb) {
    var left = 1, cuts = [];
    function one() { if (--left === 0 && cb) cb(); }
    items.forEach(function (x) {
      var m = /^(font|cut):(.*)$/.exec(x);
      if (!m) return;
      if (m[1] === 'cut') { cuts.push(m[2]); return; }
      if (SB.Lettering && SB.Lettering.ensure) { left++; SB.Lettering.ensure(m[2], one); }
    });
    if (cuts.length && SB.Scenes && SB.Scenes.loadCuts) { left++; SB.Scenes.loadCuts(cuts, one); }
    one();
  }
  /** need(paste, cb): load every font and photo the sheet uses, then cb() */
  function need(paste, cb) {
    var items = fontsOf(paste).map(function (f) { return 'font:' + f; });
    list(paste).forEach(function (p) { if (p.type === 'cut' && p.cut) items.push('cut:' + p.cut); });
    load(items, cb || function () {});
  }

  /** draw(canvas, paste, spec, opts) -> true when the whole sheet was in */
  function draw(canvas, paste, spec, opts) {
    if (!canvas || !canvas.getContext) return false;
    opts = opts || {};
    /* a look or lettering change can make a piece wider than the sheet: it shrinks until it fits inside the margins */
    list(paste).forEach(function (p) { if (p && p.type === 'text') fitWidth(p); });
    var dpr = clamp(num(opts.dpr, 1), 1, 2), w = opts.width || (canvas.width / dpr) || W, cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(w * H / W * dpr)),
        ctx, scale, needs0 = [], tok;
    if (canvas.width !== cw) canvas.width = cw;
    if (canvas.height !== ch) canvas.height = ch;
    if (canvas.style && opts.width && opts.style !== false) { canvas.style.width = w + 'px'; canvas.style.height = Math.round(w * H / W) + 'px'; }
    ctx = canvas.getContext('2d');
    if (!ctx) return false;
    scale = cw / W;
    try {
      compose(ctx, paste, scale, needs0);
      ink(canvas, paste, opts.toner !== false, ((spec && spec.seed) || 'pu') + ':' + ((paste && paste.paper) || '') + ((paste && paste.ink) || ''));
    } catch (e) {
      if (SB.log) SB.log('warn', 'Pasteup.draw', String(e && e.message ? e.message : e));
    }
    tok = canvas.__sbPaste = (canvas.__sbPaste || 0) + 1;
    if (needs0.length && !opts.noWait) {
      load(needs0, function () {
        if (canvas.__sbPaste !== tok) return;
        draw(canvas, paste, spec, Object.assign({}, opts, { noWait: true }));
        if (opts.onRedraw) opts.onRedraw(canvas);
      });
    }
    return needs0.length === 0;
  }

  SB.Pasteup = {
    W: W, H: H, FACTS: FACTS.slice(), ROLES: ROLES.slice(), STYLES: STYLES.slice(), SHAPES: SHAPES.slice(), CUT_LOOKS: CUT_LOOKS.slice(),
    MIN_READ: MIN_READ, MAX_PIECES: MAX_PIECES,
    empty: empty, clean: clean, faces: faces, face: face, box: box, corners: corners, aabb: aabb, toLocal: toLocal, toWorld: toWorld,
    fit: fitWidth, hitTest: hitTest, coverage: coverage, readable: readable, needs: needs, info: info, scraps: scraps, piece: piece, add: add, place: place,
    autoLayout: autoLayout, openSheet: openSheet, draw: draw, need: need, fontsOf: fontsOf, inks: inks, inkOk: inkOk, headFace: headFace,
    words: function () { return WORDS; }
  };
})();
