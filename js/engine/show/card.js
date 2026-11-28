/* Scene Booker — engine/show/card.js
 * SB.Card: the show page in the notebook (spec 15 sections 4 and 5, and Card.info of section 6). Owner: lane B1.
 *
 * The roster, the drafted bill, the multipliers of the bill as drafted (each with a plain reason), the half-hour asks
 * (check their schedule, ask about bad blood), promises to local bands, the trouble that can come after a yes, and what
 * the flyer leaves off.
 *
 * State (all made lazily by ensure, every field read with a default, so old saves load):
 *   state.card = { shows: { showId: { askedBeef, rolled: { key: true }, plan } }, trouble: { messageId: T } }
 *   state.world.beefs = [{ a, b, why, whyIdx, heat }]     bad blood between local bands, made once from the world seed
 *   state.player.promises = [{ bandId, day, by }]          "I'll get you on something"
 *   state.notebook.beefs / state.notebook.sched            what the player found out (SB.Notebook.knowBeef / setSched)
 *   show.bill.draft = [bandId]                             the bill as drafted (costs no time)
 *   slot.solo, slot.upfront                                a solo acoustic set; money paid when they said yes
 *
 * Trouble (BILL_BEEF, SOLO_INSTEAD) is not an event: the effect ops cannot turn a slot solo or say why a band left, so
 * each arrives as a message (SB.Mail.post) and the player answers through Card.answerTrouble(state, messageId, choice).
 * Streams: 'card' (trouble), 'card:beefs' (the beefs, once). No DOM.
 */
SB.module('Card', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;
  var CARD = C.CARD || {};
  var FACTS = ['bands', 'from', 'venue', 'date', 'doors', 'music', 'price', 'ages', 'rules'];
  var HOUSE_ROOMS = { HOUSE: 1, DIY: 1 };
  /* constants this lane keeps (not in config): */
  var TROUBLE_LEAD = 3;          // trouble is planned only for a show at least this many days out
  var TROUBLE_SPREAD = 5;        // and arrives within this many days of being planned (never closer than 2 days out)
  var DIR_EPS = 0.015;           // a multiplier this close to 1 reads as FLAT

  function today(state) { return state.clock ? state.clock.day : 0; }
  function half(state) { return (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY'; }
  function num(v, d) { return typeof v === 'number' && v === v && isFinite(v) ? v : d; }
  function clamp(x, lo, hi) { return x < lo ? lo : (x > hi ? hi : x); }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
  function dirOf(m) { return m > 1 + DIR_EPS ? 'UP' : (m < 1 - DIR_EPS ? 'DOWN' : 'FLAT'); }
  function walking(state) { try { return !!(SB.Tutorial && SB.Tutorial.walking && SB.Tutorial.walking(state)); } catch (e) { return false; } }

  function say(state, path, slots) {
    if (SB.text.off || !SB.text.has(path)) return '';
    return SB.text.line(path, slots || {}, null);   // a read (factors, roster) must not move the text stream
  }
  function genKey(state, b) {
    var p = b && b.contactId && state.people ? state.people[b.contactId] : null;
    return E.GEN_KEY[p && typeof p.gen === 'number' ? p.gen : 1];
  }
  function sayBand(state, b, path, slots) {
    var g = genKey(state, b);
    if (SB.text.has(path + '.' + g)) return say(state, path + '.' + g, slots);
    return say(state, path, slots);
  }
  function rec(state, t, showId, text, extra) {
    var r = { t: t, day: today(state), half: half(state), showId: showId || null, text: text || '' }, k;
    for (k in (extra || {})) if (has(extra, k)) r[k] = extra[k];
    return r;
  }
  function showOf(state, show) {
    if (typeof show === 'string') return state.shows ? state.shows[show] || null : null;
    return show || null;
  }
  function bandOf(state, x) {
    if (!x) return null;
    if (typeof x === 'string') return state.bands ? state.bands[x] || null : null;
    if (x.bandId && !x.members) return state.bands ? state.bands[x.bandId] || null : null;
    return x;
  }
  function live(show) { return !!show && show.status !== 'PLAYED' && show.status !== 'CANCELLED'; }
  function dateSlots(state, show, extra) {
    var s = { dow: '', date: '', room: '' }, k, rm;
    if (show) {
      try { s.dow = SB.time.fmt(show.day, 'dow'); s.date = SB.time.date(show.day).d; } catch (e) { /* no calendar words */ }
      rm = state.rooms && state.rooms[show.roomId];
      s.room = rm ? rm.name : '';
    }
    for (k in (extra || {})) if (has(extra, k)) s[k] = extra[k];
    return s;
  }

  /* ------------------------------------------------------------------ */
  /* state                                                               */
  /* ------------------------------------------------------------------ */

  function ensure(state) {
    if (!state.card || typeof state.card !== 'object') state.card = {};
    var c = state.card;
    if (!c.shows || typeof c.shows !== 'object') c.shows = {};
    if (!c.trouble || typeof c.trouble !== 'object') c.trouble = {};
    if (state.player && !Array.isArray(state.player.promises)) state.player.promises = [];
    beefs(state);
    return c;
  }
  function showRec(state, showId) {
    var c = ensure(state), s = c.shows[showId];
    if (!s || typeof s !== 'object') s = c.shows[showId] = {};
    if (!s.rolled || typeof s.rolled !== 'object') s.rolled = {};
    return s;
  }

  /* ---------------- bad blood ---------------- */

  function localIds(state) {
    return Object.keys(state.bands || {}).filter(function (id) {
      var b = state.bands[id];
      return b && b.local && !b.isPlayer && !b.playerBand && b.stage !== 'ENDED';
    }).sort();
  }
  /** state.world.beefs, made once from the world seed: about one pair per C.CARD.BEEF.perBands local bands. */
  function beefs(state) {
    if (!state.world || typeof state.world !== 'object') state.world = {};
    var w = state.world;
    if (Array.isArray(w.beefs)) return w.beefs;
    var ids = localIds(state), B = CARD.BEEF || { perBands: 8, heat: [.3, .9] }, out = [], seen = {}, r, n, tries = 0, a, b, k, why = whyList();
    w.beefs = out;
    if (ids.length < 2 || !state.rng) return out;
    r = SB.rng.stream(state, 'card:beefs');
    n = Math.max(ids.length >= B.perBands ? 1 : 0, Math.round(ids.length / B.perBands));
    while (out.length < n && tries++ < n * 20) {
      a = r.pick(ids); b = r.pick(ids);
      if (a === b) continue;
      k = a < b ? a + '|' + b : b + '|' + a;
      if (seen[k]) continue;
      seen[k] = true;
      out.push(makeBeef(state, a, b, r.int(0, Math.max(0, why.length - 1)), r3(r.range(B.heat[0], B.heat[1]))));
    }
    return out;
  }
  function whyList() { return (SB.Content.card && SB.Content.card.beef && SB.Content.card.beef.why) || []; }
  function makeBeef(state, a, b, whyIdx, heat) {
    var list = whyList(), why = '';
    if (!SB.text.off && list[whyIdx]) why = SB.text.render(list[whyIdx], { a: state.bands[a].name, b: state.bands[b].name }, null);
    return { a: a, b: b, why: why, whyIdx: whyIdx, heat: heat };
  }
  /* the one-sentence why, rendered again when it was made while text was off */
  function whyOf(state, bf) {
    var list = whyList();
    if (bf.why || SB.text.off || !list[bf.whyIdx] || !state.bands[bf.a] || !state.bands[bf.b]) return bf.why || '';
    return SB.text.render(list[bf.whyIdx], { a: state.bands[bf.a].name, b: state.bands[bf.b].name }, null);
  }
  function beefBetween(state, a, b) {
    var list = beefs(state), i;
    for (i = 0; i < list.length; i++) if ((list[i].a === a && list[i].b === b) || (list[i].a === b && list[i].b === a)) return list[i];
    return null;
  }
  /** addBeef(state, a, b): a new beef (from an event); returns it, or the one already there. */
  function addBeef(state, a, b, heat) {
    var x = beefBetween(state, a, b), B = CARD.BEEF || { heat: [.3, .9] };
    if (x || !state.bands[a] || !state.bands[b] || a === b) return x;
    x = makeBeef(state, a, b, (whyList().length ? (SB.rng.hash(a + ':' + b, 3) % whyList().length) : 0), num(heat, (B.heat[0] + B.heat[1]) / 2));
    beefs(state).push(x);
    return x;
  }
  function beefKnown(state, a, b) { return !!(SB.Notebook && SB.Notebook.beefKnown && SB.Notebook.beefKnown(state, a, b)); }
  function knowBeef(state, a, b) { if (SB.Notebook && SB.Notebook.knowBeef) SB.Notebook.knowBeef(state, a, b, today(state)); }

  /* ------------------------------------------------------------------ */
  /* the bill                                                            */
  /* ------------------------------------------------------------------ */

  /** The bill as the card reads it: opts order, else the draft, else the confirmed slots. The touring band, when there is
   *  one, is always on it (second to last when the order left it out). -> [{ bandId, band, slot, role, solo, confirmed }] */
  function billOf(state, show, order) {
    var slots = (show && show.bill && show.bill.slots) || [], bySlot = {}, ids, out = [], seen = {}, i;
    slots.forEach(function (sl) { if (sl && sl.bandId) bySlot[sl.bandId] = sl; });
    if (Array.isArray(order) && order.length) ids = order.slice();
    else if (show && show.bill && Array.isArray(show.bill.draft) && show.bill.draft.length) ids = show.bill.draft.slice();
    else ids = slots.map(function (sl) { return sl.bandId; });
    for (i = 0; i < slots.length; i++) {
      if (slots[i].role === 'TOURING' && ids.indexOf(slots[i].bandId) < 0) ids.splice(Math.max(0, ids.length - 1), 0, slots[i].bandId);
    }
    ids.forEach(function (id) {
      var b = state.bands && state.bands[id], sl = bySlot[id];
      if (!b || seen[id]) return;
      seen[id] = true;
      out.push({ bandId: id, band: b, slot: sl || null, role: sl ? sl.role : (b.local ? 'LOCAL' : 'TOURING'), solo: !!(sl && sl.solo), confirmed: !!sl });
    });
    return out;
  }

  function setDraft(state, showId, o) {
    var show = showOf(state, showId), order = (o && o.order) || [], clean = [], seen = {};
    if (!show || !show.bill) return U.no(E.REFUSE.INVALID, '');
    if (!live(show)) return U.no(E.REFUSE.LOCKED, '');
    order.forEach(function (id) { if (typeof id === 'string' && state.bands[id] && !seen[id]) { seen[id] = true; clean.push(id); } });
    show.bill.draft = clean;
    return U.yes({ draft: clean.slice() });
  }
  /** applyDraft(state, show): puts the bands that have said yes in the running order of the draft (bands not in the
   *  draft keep their place after them). Called when a yes lands, so the bill never reshuffles what the player set. */
  function applyDraft(state, show) {
    var d = show && show.bill && show.bill.draft, ids, at = {}, order;
    if (!d || !d.length || !show.bill.slots || show.bill.slots.length < 2 || !live(show)) return false;
    d.forEach(function (id, i) { at[id] = i; });
    ids = show.bill.slots.map(function (q) { return q.bandId; });
    order = ids.slice().sort(function (x, y) {
      var ax = at[x] === undefined ? 1000 + ids.indexOf(x) : at[x], ay = at[y] === undefined ? 1000 + ids.indexOf(y) : at[y];
      return ax - ay;
    });
    if (order.join('|') === ids.join('|')) return false;
    return !!(SB.Shows && SB.Shows.setBill && SB.Shows.setBill(state, show.id, { order: order }).ok !== false);
  }
  function draft(state, showId) {
    var show = showOf(state, showId);
    return show ? billOf(state, show, null).map(function (x) { return x.bandId; }) : [];
  }

  /* ------------------------------------------------------------------ */
  /* acoustic, and how two bands sit together                            */
  /* ------------------------------------------------------------------ */

  function isAcoustic(state, x) {
    var b;
    if (x && typeof x === 'object' && x.solo === true) return true;
    b = bandOf(state, x);
    if (!b) return false;
    return b.acoustic === true || (Array.isArray(b.members) && b.members.length === 1);
  }

  /* public affinity (base table and the city's tilt, never the hidden quirks): SB.Notebook.pub */
  function aff(state, fan, band) {
    var v = null;
    if (fan === band) return 1;
    if (SB.Notebook && SB.Notebook.pub) v = SB.Notebook.pub(state, 'aff:' + fan + ':' + band);
    if (typeof v !== 'number') v = C.AFFINITY[E.GENRE_INDEX[fan]][E.GENRE_INDEX[band]];
    return num(v, 0.5);
  }
  function toBand(state, fanGenre, b) {
    var w = C.SECOND_GENRE || 0.3, a = aff(state, fanGenre, b.genre);
    return b.genre2 ? (1 - w) * a + w * aff(state, fanGenre, b.genre2) : a;
  }
  function side(state, fan, b) {
    var w = C.SECOND_GENRE || 0.3, a = toBand(state, fan.genre, b);
    return fan.genre2 ? (1 - w) * a + w * toBand(state, fan.genre2, b) : a;
  }
  /** pair(state, a, b, o): how well two bands sit together, 0 to about 1.2. Both directions of C.AFFINITY, genre2 at
   *  C.SECOND_GENRE. An acoustic act beside a loud band clashes (C.CARD.acousticClash), half as much when it opens
   *  (o.opens: the acoustic one plays first). -> { fit, genre, clash } */
  function pair(state, a, b, o) {
    var A = bandOf(state, a), B = bandOf(state, b), g, f, clash, cf, sa, sb;
    if (!A || !B) return { fit: 1, genre: 1, clash: false };
    g = (side(state, A, B) + side(state, B, A)) / 2;
    sa = isAcoustic(state, a && a.solo !== undefined ? a : A); sb = isAcoustic(state, b && b.solo !== undefined ? b : B);
    clash = sa !== sb;
    f = g;
    if (clash) {
      cf = Math.min(g, num(CARD.acousticClash, .35));
      f = (o && o.opens) ? g - (g - cf) * num(CARD.acousticFirst, .5) : cf;
    }
    return { fit: r3(f), genre: r3(g), clash: clash };
  }

  /* ------------------------------------------------------------------ */
  /* the multipliers                                                     */
  /* ------------------------------------------------------------------ */

  function lerp(range, t) { return range[0] + (range[1] - range[0]) * clamp(t, 0, 1); }

  /* MIX: how well the bill reaches all three generations. Coverage of each generation is the chance at least one band
   * pulls it; the score is the mean and the weakest averaged, mapped onto C.CARD.MIX. */
  function mixOf(profiles) {
    if (!profiles.length) return { mul: 1, score: null, cover: [0, 0, 0] };
    var cover = [0, 1, 2].map(function (g) {
      var miss = 1;
      profiles.forEach(function (G) { miss *= 1 - clamp(num(G[g], 0), 0, 1); });
      return 1 - miss;
    });
    var mean = (cover[0] + cover[1] + cover[2]) / 3, low = Math.min(cover[0], cover[1], cover[2]), score = (mean + low) / 2;
    return { mul: r3(lerp(CARD.MIX || [.95, 1.12], (score - .3) / .7)), score: r3(score), cover: cover.map(r3) };
  }
  function crossGuess(state, id) {
    var v = SB.Notebook && SB.Notebook.range ? SB.Notebook.range(state, 'cross:' + id) : null;
    if (v && num(v.conf, 0) >= E.CONF.HEARD) return { x: (v.lo50 + v.hi50) / 2, known: true };
    return { x: 0.3, known: false };
  }
  function shownProfile(state, b) {
    var p = SB.Bands && SB.Bands.profile ? SB.Bands.profile(state, b.id) : C.GEN_PROFILE.MIDDLE.slice(), cg = crossGuess(state, b.id), EV = C.GEN_PROFILE.EVERYONE;
    return { G: [0, 1, 2].map(function (g) { return (1 - cg.x) * p[g] + cg.x * EV[g]; }), known: cg.known || (b.shows || []).length > 0 };
  }
  function trueProfile(state, b) {
    return SB.Bands && SB.Bands.gen ? SB.Bands.gen(state, b.id) : shownProfile(state, b).G;
  }

  /* SOUND: how the bands sit together. The mean fit of every pair is read through C.CARD.SOUND_MAP, so neighbouring
   * punk-family genres (fits of about .35 to .6) land near x0.96 to x1.05; a bill whose weakest pair is a stretch is
   * held under C.CARD.SOUND_CLASH.stretchCap; only a real clash goes under x0.90: a pair that doesn't mix at all
   * (hardcore beside folk-punk, fit .15 or less) or an acoustic act among loud bands (less when it opens).
   * -> { mul, score, clash (acoustic), band: 'CLASH'|'STRETCH'|'CLOSE'|'GREAT', low (weakest pair) } */
  function soundMap(s) {
    var M = CARD.SOUND_MAP || [[0, .82], [.15, .87], [.25, .90], [.36, .96], [.60, 1.03], [.90, 1.08]], i, t;
    if (s <= M[0][0]) return M[0][1];
    for (i = 1; i < M.length; i++) if (s <= M[i][0]) { t = (s - M[i - 1][0]) / (M[i][0] - M[i - 1][0]); return M[i - 1][1] + (M[i][1] - M[i - 1][1]) * t; }
    return M[M.length - 1][1];
  }
  function soundBand(m) {
    var K = CARD.SOUND_CLASH || {};
    return m < num(K.under, .90) ? 'CLASH' : (m < num(K.close, .96) ? 'STRETCH' : (m <= num(K.great, 1.05) ? 'CLOSE' : 'GREAT'));
  }
  function soundOf(state, bill) {
    var fits = [], clash = false, opensOnly = true, low = 9, i, j, p, A, B, s, m, K = CARD.SOUND_CLASH || {};
    for (i = 0; i < bill.length; i++) {
      for (j = i + 1; j < bill.length; j++) {
        A = { bandId: bill[i].bandId, solo: bill[i].solo }; B = { bandId: bill[j].bandId, solo: bill[j].solo };
        p = pair(state, A, B, { opens: i === 0 && isAcoustic(state, A) });
        if (p.clash) { clash = true; if (!(i === 0 && isAcoustic(state, A))) opensOnly = false; }
        if (p.genre < low) low = p.genre;
        fits.push(p.fit);
      }
    }
    if (!fits.length) return { mul: 1, score: null, clash: false, band: 'CLOSE', low: null };
    s = fits.reduce(function (x, y) { return x + y; }, 0) / fits.length;
    m = soundMap(s);
    if (low <= num(K.pair, .155)) m = Math.min(m, num(K.cap, .88));                       // a pair that doesn't mix at all
    else if (low < num(K.stretchPair, .2)) m = Math.min(m, num(K.stretchCap, .95));       // a stretch
    if (clash) m = Math.min(m, opensOnly ? num(K.acousticOpens, .93) : num(K.acoustic, .87));
    m = clamp(m, (CARD.SOUND || [.82, 1.08])[0], (CARD.SOUND || [.82, 1.08])[1]);
    return { mul: r3(m), score: r3(s), clash: clash, band: soundBand(r3(m)), low: r3(low) };
  }
  /* what the SOUND row says, by how far the bill stretches; the CLOSE words name how many bands stay */
  var SOUND_WORDS = {
    CLOSE: ['These bands are close enough that most people stay for {all}.'],
    GREAT: null, STRETCH: null, CLASH: null
  };
  function soundSay(state, snd, n) {
    var key = { GREAT: 'UP', CLOSE: 'CLOSE', STRETCH: 'FLAT', CLASH: 'DOWN' }[snd.band] || dirOf(snd.mul),
        all = n <= 2 ? 'both' : (n === 3 ? 'all three' : (n === 4 ? 'all four' : 'all of them')), t;
    if (SB.text.off) return '';
    t = say(state, 'card.factor.SOUND.' + key, { all: all });
    if (!t && SOUND_WORDS[key]) t = SB.text.render(SOUND_WORDS[key][0], { all: all }, null);
    return t;
  }

  function pubDraw(state, b) { return SB.Bands && SB.Bands.publicDraw ? num(SB.Bands.publicDraw(state, b, 'city'), 0) : num(b.followers, 0) * C.FOLLOW_RATE; }
  function trueDraw(state, b) { return SB.Bands && SB.Bands.draw ? num(SB.Bands.draw(state, b.id, 'city'), 0) : pubDraw(state, b); }

  /* ORDER: the usual running order. Locals up by pull, the biggest local last, the touring band second to last, an
   * acoustic act first. Shown, never applied: the model's stay maths already reads the order. */
  function usualOrder(state, bill) {
    var locals = bill.filter(function (x) { return x.role !== 'TOURING'; }), touring = bill.filter(function (x) { return x.role === 'TOURING'; }), out;
    locals.sort(function (a, b) {
      var aa = isAcoustic(state, a) ? 1 : 0, ab = isAcoustic(state, b) ? 1 : 0;
      if (aa !== ab) return ab - aa;
      return pubDraw(state, a.band) - pubDraw(state, b.band) || (a.bandId < b.bandId ? -1 : 1);
    });
    out = locals.map(function (x) { return x.bandId; });
    touring.forEach(function (t) { out.splice(Math.max(0, out.length - 1), 0, t.bandId); });
    return out;
  }

  /* RUB: growth after the show for a small band under a much bigger one: x1 at C.CARD.RUB.ratioAt, rising by half a step
   * for every doubling past it, to C.CARD.RUB.max. Applied by Bands.afterShow only when the room filled (RUB.fill). */
  function rubOf(ratio) {
    var R = CARD.RUB || { max: 2, ratioAt: 2 };
    if (!(ratio >= R.ratioAt)) return 1;
    return r3(Math.min(R.max, 1 + (R.max - 1) * (Math.log(ratio / R.ratioAt) / Math.LN2) / 2));
  }

  function openPromises(state) {
    var p = state.player && Array.isArray(state.player.promises) ? state.player.promises : [];
    return p.filter(function (x) { return x && x.bandId && !x.done; });
  }

  function feeFor(state, x, show) {
    if (x.slot && typeof x.slot.fee === 'number') return x.slot.fee;
    if (!x.band.local) return 0;
    try { var f = SB.Bands.fee(state, x.bandId, show.id); return f ? num(f.amount, 0) : 0; } catch (e) { return 0; }
  }

  function F(id, label, mul, kind, why, known, extra) {
    var f = { id: id, label: label, mul: r3(mul), kind: kind, dir: dirOf(mul), why: why || '', known: known !== false, applied: kind === 'heads' }, k;
    for (k in (extra || {})) if (has(extra, k)) f[k] = extra[k];
    return f;
  }
  function L(id) { return SB.text.off ? id : (SB.text.has('card.factor.' + id + '.label') ? SB.text.line('card.factor.' + id + '.label', {}, null) : id); }

  /** factors(state, show, opts): the bill's multipliers (spec 15 section 4).
   *  opts.neutral { SOUND, MIX, INFO }: true leaves that factor at 1 in what the model applies (the ablations).
   *  opts.bill: a what-if order of band ids.
   *  -> { list:[F], headsMul, qMul, growth:{bandId:mul}, cred:{trust,name,bands}, upfront:{total,bands}, usual:[ids],
   *       shown:{ headsMul }, model:{ headsMul, genMul, set1Mul, touringMul, lateMin, riskMul, reachMul, leave, agesTurned,
   *       regulars, tba, pullMul:{bandId:mul} } }
   *  Every row of list is what the player can know (public profiles and the notebook's estimates, public draws and
   *  affinity); the model part and growth are the truth and are for the engine only. */
  function factors(state, show, opts) {
    show = showOf(state, show);
    opts = opts || {};
    var neutral = opts.neutral || {}, list = [], bill = show ? billOf(state, show, opts.bill) : [], P = CARD.PROMISE || { trust: 3, name: .2 };
    var out = { list: list, headsMul: 1, qMul: 1, growth: {}, cred: { trust: 0, name: 0, bands: [] }, upfront: { total: 0, bands: {} },
                usual: [], shown: { headsMul: 1 }, model: null };
    if (!show) { out.model = modelOf(1, 1, 1, null, {}); return out; }

    /* MIX */
    var shownP = bill.map(function (x) { return shownProfile(state, x.band); });
    var mixS = mixOf(shownP.map(function (p) { return p.G; })), mixT = mixOf(bill.map(function (x) { return trueProfile(state, x.band); }));
    var mixKnown = shownP.every(function (p) { return p.known; });
    list.push(F('MIX', L('MIX'), mixS.mul, 'heads', say(state, 'card.factor.MIX.' + (mixKnown ? dirOf(mixS.mul) : 'unknown'), {}), mixKnown,
                { cover: mixS.cover, needs: mixKnown ? null : 'SEE_THEM' }));

    /* SOUND */
    var snd = soundOf(state, bill);
    list.push(F('SOUND', L('SOUND'), snd.mul, 'heads', soundSay(state, snd, bill.length) +
                (snd.clash ? (' ' + say(state, 'card.factor.SOUND.acoustic', {})) : ''), true, { clash: snd.clash, band: snd.band }));

    /* ORDER */
    var now = bill.map(function (x) { return x.bandId; }), usual = usualOrder(state, bill), same = now.join(',') === usual.join(',');
    out.usual = usual;
    list.push(F('ORDER', L('ORDER'), 1, 'night', say(state, 'card.factor.ORDER.' + (bill.length < 2 ? 'FLAT' : (same ? 'UP' : 'DOWN')), {}), true,
                { usual: usual.slice(), matches: same, dir: bill.length < 2 ? 'FLAT' : (same ? 'UP' : 'DOWN') }));

    /* RUB */
    var bestShown = 1, rubBand = null;
    bill.forEach(function (x) {
      var dp = Math.max(1, pubDraw(state, x.band)), dt = Math.max(1, trueDraw(state, x.band)), maxP = 0, maxT = 0, gs, gt;
      bill.forEach(function (y) { if (y.bandId !== x.bandId) { maxP = Math.max(maxP, pubDraw(state, y.band)); maxT = Math.max(maxT, trueDraw(state, y.band)); } });
      if (!x.band.local) return;                                   // touring bands grow elsewhere
      gs = rubOf(maxP / dp); gt = rubOf(maxT / dt);
      if (gt > 1) out.growth[x.bandId] = gt;
      if (gs > bestShown) { bestShown = gs; rubBand = x.band; }
    });
    list.push(F('RUB', L('RUB'), bestShown, 'growth', say(state, 'card.factor.RUB.' + (rubBand ? 'UP' : 'FLAT'), { band: rubBand ? rubBand.name : '' }), true,
                { bandId: rubBand ? rubBand.id : null }));

    /* PROMISE */
    var promised = {}, pList = [];
    openPromises(state).forEach(function (p) { promised[p.bandId] = true; });
    bill.forEach(function (x) { if (promised[x.bandId]) pList.push(x.band); });
    pList.forEach(function (b) {
      out.cred.trust += P.trust; out.cred.name += P.name; out.cred.bands.push(b.id);
      list.push(F('PROMISE', L('PROMISE'), 1, 'cred', say(state, 'card.factor.PROMISE.UP', { band: b.name }), true, { bandId: b.id, dir: 'UP' }));
    });
    if (!pList.length) list.push(F('PROMISE', L('PROMISE'), 1, 'cred', say(state, 'card.factor.PROMISE.FLAT', {}), true, { bandId: null }));
    out.cred.name = r3(out.cred.name);

    /* UPFRONT */
    bill.forEach(function (x) {
      var amt = x.slot && typeof x.slot.upfront === 'number' ? x.slot.upfront : (SB.Bands && SB.Bands.upfront ? SB.Bands.upfront(state, x.bandId, feeFor(state, x, show)) : 0);
      if (amt > 0) {
        out.upfront.bands[x.bandId] = amt; out.upfront.total += amt;
        list.push(F('UPFRONT', L('UPFRONT'), 1, 'cash', say(state, 'card.factor.UPFRONT.UP', { band: x.band.name, amount: amt }), true,
                    { bandId: x.bandId, amount: amt, paid: !!(x.slot && x.slot.upfront > 0), dir: 'DOWN' }));
      }
    });
    if (!out.upfront.total) list.push(F('UPFRONT', L('UPFRONT'), 1, 'cash', say(state, 'card.factor.UPFRONT.FLAT', {}), true, { bandId: null, amount: 0 }));

    /* WORN */
    var worst = 1, wornBand = null;
    bill.forEach(function (x) {
      var f = 1;
      try { f = SB.Bands.fresh(state, x.band, show.day); } catch (e) { f = 1; }
      if (f < worst) { worst = f; wornBand = x.band; }
    });
    list.push(F('WORN', L('WORN'), worst < .9 ? worst : 1, 'night', say(state, 'card.factor.WORN.' + (worst < .9 ? 'DOWN' : 'FLAT'), { band: wornBand ? wornBand.name : '' }), true,
                { bandId: worst < .9 && wornBand ? wornBand.id : null }));

    /* INFO */
    var inf = info(state, show);
    if (!inf.made) list.push(F('INFO', L('INFO'), 1, 'heads', say(state, 'card.factor.INFO.none', {}), true, { fact: null }));
    else if (!inf.missing.length) list.push(F('INFO', L('INFO'), 1, 'heads', say(state, 'card.factor.INFO.FLAT', {}), true, { fact: null }));
    else inf.missing.forEach(function (k) {
      list.push(F('INFO', L('INFO'), k === 'music' || k === 'price' ? (C.FLYER_INFO[k] ? C.FLYER_INFO[k].heads : 1) : 1, 'heads',
                  say(state, 'card.factor.INFO.' + k, {}), true, { fact: k, dir: 'DOWN' }));
    });

    /* what is applied: MIX x SOUND x INFO's turnout part, once, clamped */
    var H = CARD.HEADS || [.75, 1.2];
    var mT = neutral.MIX ? 1 : mixT.mul, sT = neutral.SOUND ? 1 : snd.mul, iT = neutral.INFO ? 1 : inf.model.headsMul;
    var pull = {};
    bill.forEach(function (x) { if (x.solo) pull[x.bandId] = num(CARD.TROUBLE && CARD.TROUBLE.soloPull, .5); });
    out.model = modelOf(r3(clamp(mT * sT * iT, H[0], H[1])), mT, sT, neutral.INFO ? null : inf, pull);
    out.headsMul = out.model.headsMul;
    out.shown.headsMul = r3(clamp(mixS.mul * snd.mul * inf.model.headsMul, H[0], H[1]));
    return out;
  }

  function modelOf(headsMul, mix, sound, inf, pull) {
    var m = inf ? inf.model : null;
    return { headsMul: headsMul, genMul: null, mix: mix, sound: sound,
             set1Mul: m ? m.set1Mul : 1, touringMul: m ? m.touringMul : 1, lateMin: m ? m.lateMin : 0, riskMul: m ? m.riskMul : 1,
             reachMul: m ? m.reachMul : 1, leave: m ? m.leave : 0, agesTurned: m ? m.agesTurned : 0, regulars: m ? m.regulars : 0,
             tba: m ? m.tba : false, pullMul: pull || {} };
  }

  /* ------------------------------------------------------------------ */
  /* the flyer's facts (spec 15 section 6)                               */
  /* ------------------------------------------------------------------ */

  /** info(state, show): what the flyer carries and what leaving things off does (C.FLYER_INFO). Every fact is true when
   *  show.flyer.info is absent (no flyer yet, a rolled flyer, an old save). A fact only counts as missing where it applies:
   *  AGES on an 18+ or 21+ night, the house line at a house or DIY room, FROM when there is a touring band.
   *  -> { made, facts:{k:bool}, needed:{k:bool}, missing:[k], model:{ headsMul, set1Mul, touringMul, lateMin, riskMul,
   *       reachMul, leave, agesTurned, regulars, tba } } */
  function info(state, show) {
    show = showOf(state, show);
    var fl = show && show.flyer, src = fl && fl.info && typeof fl.info === 'object' ? fl.info : null, FI = C.FLYER_INFO || {};
    var facts = {}, needed = {}, missing = [], room = show && state.rooms ? state.rooms[show.roomId] : null;
    var touring = !!(show && ((show.bill && show.bill.slots) || []).some(function (sl) { return sl.role === 'TOURING'; }));
    FACTS.forEach(function (k) {
      facts[k] = !src || src[k] !== false;
      needed[k] = k === 'ages' ? !!(show && show.door && show.door.ages && show.door.ages !== 'ALL')
                : (k === 'rules' ? !!(room && HOUSE_ROOMS[room.kind]) : (k === 'from' ? touring : true));
      if (needed[k] && !facts[k]) missing.push(k);
    });
    function miss(k) { return missing.indexOf(k) >= 0; }
    function g(k, f, d) { return FI[k] && typeof FI[k][f] === 'number' ? FI[k][f] : d; }
    var m = {
      headsMul: r3((miss('music') ? g('music', 'heads', 1) : 1) * (miss('price') ? g('price', 'heads', 1) : 1)),
      set1Mul: miss('music') ? g('music', 'set1', 1) : 1,
      touringMul: miss('from') ? g('from', 'touring', 1) : 1,
      lateMin: miss('doors') ? g('doors', 'lateMin', 0) : 0,
      riskMul: miss('rules') ? g('rules', 'risk', 1) : 1,
      reachMul: r3((miss('venue') ? g('venue', 'reach', 1) : 1) * (miss('date') ? g('date', 'reach', 1) : 1)),
      leave: miss('price') ? g('price', 'leave', 0) : 0,
      agesTurned: miss('ages') ? g('ages', 'turned', 0) : 0,
      regulars: miss('ages') ? g('ages', 'regulars', 0) : 0,
      tba: miss('bands') || !!(show && show.promo && show.promo.flyer && show.promo.flyer.tba)
    };
    return { made: !!src, facts: facts, needed: needed, missing: missing, model: m };
  }

  /* ------------------------------------------------------------------ */
  /* the roster                                                          */
  /* ------------------------------------------------------------------ */

  /** roster(state, showId, o): every local band the player knows of (the stack), as stickers. Only public facts and what the
   *  notebook knows. o: { genre, crowd: 'KIDS'|'MIDDLE'|'OLD', sort: 'pull'|'name'|'genre'|'crowd' } */
  function roster(state, showId, o) {
    o = o || {};
    var show = showOf(state, showId), onBill = {}, promised = {}, ids, rows, GK = ['KIDS', 'MIDDLE', 'OLD'];
    if (show) billOf(state, show, null).forEach(function (x) { onBill[x.bandId] = true; });
    openPromises(state).forEach(function (p) { promised[p.bandId] = p; });
    ids = SB.Bands && SB.Bands.list ? SB.Bands.list(state, { local: true, active: true, stack: true }) : [];
    rows = ids.map(function (id) {
      var b = state.bands[id], sp = shownProfile(state, b), rng = SB.Notebook && SB.Notebook.range ? SB.Notebook.range(state, 'draw:' + id + ':city') : null;
      var fee = { pay: 'FREE', amount: 0 }, tr = { value: 0, stage: 'STRANGER' }, sch = show && SB.Notebook && SB.Notebook.sched ? SB.Notebook.sched(state, id, show.id) : null, vetted = true;
      try { fee = SB.Bands.fee(state, id, show ? show.id : null) || fee; } catch (e) { /* keep the default */ }
      try { tr = SB.Bands.trust(state, id); } catch (e2) { /* keep the default */ }
      if (SB.Vet && SB.Vet.isVetted) { try { vetted = !!SB.Vet.isVetted(state, id); } catch (e3) { vetted = true; } }
      var up = SB.Bands.upfront ? SB.Bands.upfront(state, id, fee.amount) : 0;
      return {
        id: id, name: b.name, genre: b.genre, genre2: b.genre2 || null, acoustic: isAcoustic(state, b), own: !!b.isPlayer,
        crowd: sp.G.map(r3), crowdKnown: sp.known, pull: rng ? { text: rng.text, lo: rng.lo50, hi: rng.hi50, conf: rng.conf } : null,
        pubPull: Math.round(pubDraw(state, b)), ask: { pay: fee.pay, amount: fee.amount }, upfront: up, trust: { value: tr.value, stage: tr.stage },
        promised: !!promised[id], promiseBy: promised[id] ? promised[id].by : null, vetted: vetted,
        playingThatWeek: sch ? !sch.free : null, playingLots: sch ? !!sch.lots : null, checked: !!sch, onBill: !!onBill[id]
      };
    });
    if (o.genre) rows = rows.filter(function (r) { return r.genre === o.genre || r.genre2 === o.genre; });
    if (o.crowd && GK.indexOf(o.crowd) >= 0) rows = rows.filter(function (r) { return r.crowd[GK.indexOf(o.crowd)] >= 0.6; });
    rows.sort(function (a, b) {
      if (o.sort === 'name') return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
      if (o.sort === 'genre') return a.genre < b.genre ? -1 : (a.genre > b.genre ? 1 : (b.pubPull - a.pubPull));
      if (o.sort === 'crowd' && o.crowd) { var gi = GK.indexOf(o.crowd); return b.crowd[gi] - a.crowd[gi]; }
      return b.pubPull - a.pubPull || (a.id < b.id ? -1 : 1);
    });
    return rows;
  }

  /* ------------------------------------------------------------------ */
  /* the half-hour asks                                                  */
  /* ------------------------------------------------------------------ */

  function spendCheck(state) {
    var h = num(CARD.CHECK && CARD.CHECK.hours, 0.5), r;
    if (SB.Week && SB.Week.fits) { r = SB.Week.fits(state, h); if (r && r.ok === false) return r; }
    if (SB.Week && SB.Week.spend) { r = SB.Week.spend(state, h); if (r && r.ok === false) return r; return U.yes({ records: (r && r.records) || [], hours: h }); }
    return U.yes({ records: [], hours: h });
  }

  /** checkSchedule(state, bandId, showId): ½ hr tonight. Whether they are free that night and how much they have been
   *  playing; stored in the notebook (SB.Notebook.sched) for the roster's PLAYING THAT WEEK. */
  function checkSchedule(state, bandId, showId) {
    var b = state.bands && state.bands[bandId], show = showOf(state, showId), sp, onThis, free, plays, lots, road, v, key;
    if (!b || !show) return U.no(E.REFUSE.INVALID, '');
    sp = spendCheck(state);
    if (!sp.ok) return sp;
    onThis = ((show.bill && show.bill.slots) || []).some(function (sl) { return sl.bandId === bandId; });
    free = onThis || !!SB.Bands.isFree(state, bandId, show.day);
    plays = SB.Bands.playsLately ? SB.Bands.playsLately(state, bandId, show.id) : 0;
    lots = plays >= num(C.YES.busyPlays, 3);
    road = SB.Bands.tours ? !!SB.Bands.tours(state, bandId) : false;
    v = { day: today(state), free: free, plays: plays, lots: lots, road: road };
    if (SB.Notebook && SB.Notebook.setSched) SB.Notebook.setSched(state, bandId, show.id, v);
    key = !free ? 'BUSY' : (lots ? 'LOTS' : (road ? 'ROAD' : 'FREE'));
    return U.yes({ free: free, plays: plays, lots: lots, road: road, key: key, records: sp.records,
                   text: say(state, 'card.sched.' + key, dateSlots(state, show, { band: b.name, plays: plays })) });
  }

  /** askBadBlood(state, showId): ½ hr tonight. Every beef that touches a band on the bill (as drafted) becomes known, so the
   *  player can keep the two apart. -> { found:[{ a, b, why }], text } */
  function askBadBlood(state, showId) {
    var show = showOf(state, showId), bill, on = {}, found = [], sp, text;
    if (!show) return U.no(E.REFUSE.INVALID, '');
    bill = billOf(state, show, null);
    sp = spendCheck(state);
    if (!sp.ok) return sp;
    bill.forEach(function (x) { on[x.bandId] = true; });
    beefs(state).forEach(function (bf) {
      if (!on[bf.a] && !on[bf.b]) return;
      if (!state.bands[bf.a] || !state.bands[bf.b]) return;
      knowBeef(state, bf.a, bf.b);
      found.push({ a: bf.a, b: bf.b, why: whyOf(state, bf), both: !!(on[bf.a] && on[bf.b]) });
    });
    showRec(state, show.id).askedBeef = today(state);
    if (!bill.length) text = say(state, 'card.beef.empty', {});
    else if (!found.length) text = say(state, 'card.beef.none', {});
    else text = found.map(function (f) { return say(state, 'card.beef.found', { a: state.bands[f.a].name, b: state.bands[f.b].name, why: f.why }); }).join(' ');
    return U.yes({ found: found, text: text, records: sp.records });
  }
  /** knownBeefs(state, showId): the beefs the player knows that touch this show's bill. */
  function knownBeefsFor(state, showId) {
    var show = showOf(state, showId), on = {};
    if (!show) return [];
    billOf(state, show, null).forEach(function (x) { on[x.bandId] = true; });
    return beefs(state).filter(function (bf) { return (on[bf.a] || on[bf.b]) && beefKnown(state, bf.a, bf.b); })
      .map(function (bf) { return { a: bf.a, b: bf.b, why: whyOf(state, bf), both: !!(on[bf.a] && on[bf.b]) }; });
  }

  /* ------------------------------------------------------------------ */
  /* promises                                                            */
  /* ------------------------------------------------------------------ */

  function promise(state, bandId) {
    var b = state.bands && state.bands[bandId], P = CARD.PROMISE || { days: 45 };
    ensure(state);
    if (!b || !b.local || b.isPlayer) return U.no(E.REFUSE.INVALID, '');
    if (openPromises(state).some(function (p) { return p.bandId === bandId; })) return U.no(E.REFUSE.ALREADY, '');
    state.player.promises.push({ bandId: bandId, day: today(state), by: today(state) + P.days });
    return U.yes({ by: today(state) + P.days, text: say(state, 'card.promise.made', { band: b.name }) });
  }
  function promises(state) {
    ensure(state);
    return openPromises(state).map(function (p) {
      var b = state.bands[p.bandId];
      return { bandId: p.bandId, name: b ? b.name : '', day: p.day, by: p.by, daysLeft: p.by - today(state) };
    });
  }
  function onABill(state, bandId, since) {
    return Object.keys(state.shows || {}).some(function (sid) {
      var s = state.shows[sid];
      if (!s || s.status === 'CANCELLED' || !s.bill || !s.bill.slots) return false;
      if (s.status === 'PLAYED' && s.day < since) return false;
      return s.bill.slots.some(function (sl) { return sl.bandId === bandId; });
    });
  }
  function promiseDaily(state) {
    var out = [], P = CARD.PROMISE || { days: 45, name: .2 }, list = state.player.promises, keep = [];
    list.forEach(function (p) {
      var b = state.bands[p.bandId], r, msgId, text;
      if (!p || !b) return;
      if (onABill(state, p.bandId, p.day)) {
        if (SB.Bands.addTrust) out.push(SB.Bands.addTrust(state, p.bandId, 'PROMISE_KEPT', {}));
        if (SB.Game && SB.Game.adjustName && P.name) { r = SB.Game.adjustName(state, P.name, 'PROMISE'); if (r) out.push(r); }
        out.push(rec(state, 'NEWS', null, say(state, 'card.promise.kept', { band: b.name }), { k: 'PROMISE_KEPT', refs: { bandId: b.id } }));
        return;
      }
      if (today(state) > p.by) {
        if (SB.Bands.addTrust) out.push(SB.Bands.addTrust(state, p.bandId, 'PROMISE_BROKEN', {}));
        text = sayBand(state, b, 'card.promise.broken', { band: b.name, days: today(state) - p.day });
        if (SB.Mail && SB.Mail.post && b.stage !== 'ENDED') {
          msgId = SB.Mail.post(state, { kind: 'BAND', fromId: b.contactId || null, fromName: b.name, subject: say(state, 'card.promise.brokenSubject', {}),
                                        body: text, needs: false, refs: { bandId: b.id } });
          out.push(rec(state, 'MESSAGE', null, '', { messageId: msgId, kind: 'BAND', fromName: b.name, needs: false }));
        }
        return;
      }
      keep.push(p);
    });
    state.player.promises = keep;
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* money up front: from the ask onto the slot                          */
  /* ------------------------------------------------------------------ */

  /** syncUpfront(state, show): copies what a band was paid when it said yes (Bands.answerAsk, ask.upfront) onto its slot
   *  as slot.upfront. Safe to call any time; the night's settle should call it before reading slot.upfront. */
  function syncUpfront(state, show) {
    show = showOf(state, show);
    if (!show || !show.bill || !show.bill.slots) return 0;
    var n = 0;
    show.bill.slots.forEach(function (sl) {
      var a = sl.askId && state.asks ? state.asks[sl.askId] : null;
      if (typeof sl.upfront === 'number') return;
      if (a && a.upfront > 0) { sl.upfront = a.upfront; n++; }
    });
    return n;
  }

  /* ------------------------------------------------------------------ */
  /* trouble after a yes (spec 15 section 5)                             */
  /* ------------------------------------------------------------------ */

  function slotOf(show, bandId) {
    var s = (show && show.bill && show.bill.slots) || [], i;
    for (i = 0; i < s.length; i++) if (s[i].bandId === bandId) return s[i];
    return null;
  }
  function soloAble(state, sl) {
    var b = state.bands[sl.bandId];
    return !!b && b.local && !b.isPlayer && !b.playerBand && sl.role !== 'TOURING' && !sl.solo && !isAcoustic(state, b);
  }
  function planDay(state, r, show) {
    var last = show.day - 2, first = today(state) + 1;
    return Math.min(last, first + r.int(0, TROUBLE_SPREAD - 1));
  }

  /* Plans at most one piece of trouble per show. BILL_BEEF: each beef pair that is on the bill together (said yes, both)
   * is rolled once at C.CARD.TROUBLE.BILL_BEEF; a pair the player asked about and still put together can blow up too
   * (they knew). SOLO_INSTEAD: each local slot is rolled once at TROUBLE.SOLO_INSTEAD, the show's whole chance capped
   * at TROUBLE.perShow. BAND_DROPS stays with the Director. */
  function planTrouble(state, show, r) {
    var T = CARD.TROUBLE || {}, s = showRec(state, show.id), slots = (show.bill && show.bill.slots) || [], i, j, a, b, k, bf, fresh = [], p;
    if (s.plan || s.done) return;
    if (show.day - today(state) < TROUBLE_LEAD) return;
    for (i = 0; i < slots.length; i++) {
      for (j = i + 1; j < slots.length; j++) {
        a = slots[i].bandId; b = slots[j].bandId;
        k = 'beef:' + (a < b ? a + '|' + b : b + '|' + a);
        if (s.rolled[k]) continue;
        bf = beefBetween(state, a, b);
        s.rolled[k] = true;
        if (!bf) continue;
        if (r.chance(num(T.BILL_BEEF, .6))) {
          /* the band that pulls out is the one that said yes last (it sees who else is on it) */
          var who = slots[j].role === 'TOURING' ? a : b, other = who === a ? b : a;
          s.plan = { kind: 'BILL_BEEF', bandId: who, otherId: other, day: planDay(state, r, show) };
          return;
        }
      }
    }
    slots.forEach(function (sl) { if (!s.rolled['solo:' + sl.bandId] && soloAble(state, sl)) fresh.push(sl.bandId); });
    if (!fresh.length) return;
    fresh.forEach(function (id) { s.rolled['solo:' + id] = true; });
    p = Math.min(num(T.perShow, .25), 1 - Math.pow(1 - num(T.SOLO_INSTEAD, .08), fresh.length));
    if (r.chance(p)) { s.plan = { kind: 'SOLO_INSTEAD', bandId: r.pick(fresh), otherId: null, day: planDay(state, r, show) }; return; }
    /* a band that said yes and then can't make it (user 2026-11-28: 10 to 15 percent of booked bands): each local slot
     * rolled once at TROUBLE.DROP_OUT */
    for (i = 0; i < fresh.length; i++) {
      if (s.rolled['drop:' + fresh[i]]) continue;
      s.rolled['drop:' + fresh[i]] = true;
      if (r.chance(num(T.DROP_OUT, 0))) { s.plan = { kind: 'DROP_OUT', bandId: fresh[i], otherId: null, day: planDay(state, r, show) }; return; }
    }
  }

  function dropNote(state, show, sl, why) {
    if (!Array.isArray(show.bill.dropped)) show.bill.dropped = [];
    show.bill.dropped.push({ bandId: sl.bandId, why: why, willing: false, day: show.day, role: sl.role, pay: sl.pay, fee: sl.fee, want: sl.want || null });
  }
  function takeOff(state, show, bandId, why) {
    var sl = slotOf(show, bandId), out = [], res, up;
    if (!sl) return out;
    up = typeof sl.upfront === 'number' ? sl.upfront : 0;
    if (!up && sl.askId && state.asks && state.asks[sl.askId] && state.asks[sl.askId].upfront > 0) up = state.asks[sl.askId].upfront;
    res = SB.Shows.dropBand(state, show.id, bandId, 'BAND');
    if (res && res.records) out = out.concat(res.records);
    if (res && res.ok !== false) {
      dropNote(state, show, sl, why);
      /* they give back what they were paid up front */
      if (up > 0 && SB.Money && SB.Money.earn) SB.Money.earn(state, up, 'LOCAL', state.bands[bandId].name + ' (gave back)', { bandId: bandId, showId: show.id });
    }
    return out;
  }

  function deliver(state, show, plan) {
    var b = state.bands[plan.bandId], o = plan.otherId ? state.bands[plan.otherId] : null, s = showRec(state, show.id), out = [], body, msgId, sl;
    s.plan = null; s.done = plan.kind;
    sl = slotOf(show, plan.bandId);
    if (!b || !sl || (plan.otherId && !slotOf(show, plan.otherId))) return out;
    var slots = dateSlots(state, show, { band: b.name, other: o ? o.name : '' });
    body = sayBand(state, b, 'card.trouble.' + plan.kind + '.body', slots);
    if (plan.kind === 'BILL_BEEF') {
      knowBeef(state, plan.bandId, plan.otherId);                        // it blew up: now everybody knows
      out = out.concat(takeOff(state, show, plan.bandId, SB.text.off ? '' : SB.text.render(
        (SB.Content.card && SB.Content.card.trouble.BILL_BEEF.dropWhy) || '', slots, null)));
    }
    if (plan.kind === 'DROP_OUT') {
      out = out.concat(takeOff(state, show, plan.bandId, SB.text.off ? '' : SB.text.render(
        (SB.Content.card && SB.Content.card.trouble.DROP_OUT.dropWhy) || '', slots, null)));
    }
    msgId = SB.Mail.post(state, { kind: 'BAND', fromId: b.contactId || null, fromName: b.name, subject: say(state, 'card.trouble.' + plan.kind + '.subject', slots),
                                  body: body, needs: true, refs: { showId: show.id, bandId: b.id } });
    ensure(state).trouble[msgId] = { kind: plan.kind, showId: show.id, bandId: b.id, otherId: plan.otherId || null, day: today(state), open: true, choice: null };
    out.push(rec(state, 'MESSAGE', show.id, '', { messageId: msgId, kind: 'BAND', fromName: b.name, needs: true, trouble: plan.kind }));
    return out;
  }

  var CHOICES = { BILL_BEEF: ['UNDERSTOOD'], SOLO_INSTEAD: ['TAKE_SOLO', 'FIND_ANOTHER'], DROP_OUT: ['UNDERSTOOD'] };

  /** trouble(state, messageId): the trouble behind a message, with its choices, or null. */
  function trouble(state, messageId) {
    var t = ensure(state).trouble[messageId];
    if (!t) return null;
    return { messageId: messageId, kind: t.kind, showId: t.showId, bandId: t.bandId, otherId: t.otherId, open: !!t.open, choice: t.choice,
             choices: (CHOICES[t.kind] || []).map(function (id) {
               var c = SB.Content.card && SB.Content.card.trouble[t.kind] && SB.Content.card.trouble[t.kind].choices[id];
               return { id: id, label: c ? c.label : id, likely: c ? c.likely : '' };
             }) };
  }
  /** troubles(state, showId): the open trouble on a show (the show page shows the hole; NEXT says to answer or fill it). */
  function troubles(state, showId) {
    var T = ensure(state).trouble;
    return Object.keys(T).filter(function (id) { return T[id].open && (!showId || T[id].showId === showId); }).map(function (id) { return trouble(state, id); });
  }

  /** answerTrouble(state, messageId, choice): BILL_BEEF: UNDERSTOOD. SOLO_INSTEAD: TAKE_SOLO (slot.solo = true, smaller
   *  pull, acoustic) or FIND_ANOTHER (they come off the bill, no hard feelings). -> Result { records, text } */
  function answerTrouble(state, messageId, choice) {
    var t = ensure(state).trouble[messageId], show, out = [], sl, c, m;
    if (!t) return U.no(E.REFUSE.INVALID, '');
    if (!t.open) return U.no(E.REFUSE.ALREADY, '');
    if ((CHOICES[t.kind] || []).indexOf(choice) < 0) return U.no(E.REFUSE.INVALID, '');
    show = showOf(state, t.showId);
    if (t.kind === 'SOLO_INSTEAD' && show && live(show)) {
      sl = slotOf(show, t.bandId);
      if (choice === 'TAKE_SOLO' && sl) sl.solo = true;
      if (choice === 'FIND_ANOTHER' && sl) out = out.concat(takeOff(state, show, t.bandId, SB.text.off ? '' : SB.text.render(SB.Content.card.trouble.SOLO_INSTEAD.dropWhy, {}, null)));
    }
    t.open = false; t.choice = choice; t.answered = today(state);
    m = ((state.mail && state.mail.messages) || []).filter(function (x) { return x.id === messageId; })[0];
    if (m) { m.needs = false; m.read = true; }
    c = SB.Content.card && SB.Content.card.trouble[t.kind] && SB.Content.card.trouble[t.kind].choices[choice];
    return U.yes({ records: out, text: c && !SB.text.off ? SB.text.render(c.result, {}, null) : '' });
  }

  /* ------------------------------------------------------------------ */
  /* the daily pass                                                      */
  /* ------------------------------------------------------------------ */

  /** daily(state) -> records[]: promises kept or let go, money up front onto slots, trouble planned and delivered, and a
   *  solo offer nobody answered taken on the day of the show. Never plans trouble during the walkthrough. */
  function daily(state) {
    var out = [], c = ensure(state), r, quiet = walking(state), d = today(state);
    if (state.player) out = out.concat(promiseDaily(state));
    Object.keys(state.shows || {}).sort().forEach(function (sid) {
      var show = state.shows[sid], s;
      if (!live(show)) return;
      syncUpfront(state, show);
      if (quiet || show.status !== 'CONFIRMED') return;
      r = r || SB.rng.stream(state, 'card');
      planTrouble(state, show, r);
      s = c.shows[sid];
      if (s && s.plan && d >= s.plan.day) out = out.concat(deliver(state, show, s.plan));
    });
    /* a solo offer nobody answered: they turn up and play on their own */
    Object.keys(c.trouble).forEach(function (id) {
      var t = c.trouble[id], show = showOf(state, t.showId);
      if (t.open && t.kind === 'SOLO_INSTEAD' && show && d >= show.day) answerTrouble(state, id, 'TAKE_SOLO');
    });
    return out.filter(Boolean);
  }

  return {
    ensure: ensure, isAcoustic: isAcoustic, pair: pair, factors: factors, setDraft: setDraft, draft: draft, applyDraft: applyDraft, roster: roster,
    checkSchedule: checkSchedule, askBadBlood: askBadBlood, promise: promise, promises: promises, info: info, daily: daily,
    /* extras */
    bill: function (state, showId, order) { var s = showOf(state, showId); return s ? billOf(state, s, order).map(function (x) { return { bandId: x.bandId, role: x.role, solo: x.solo, confirmed: x.confirmed }; }) : []; },
    beefs: beefs, addBeef: addBeef, knownBeefs: knownBeefsFor, syncUpfront: syncUpfront,
    trouble: trouble, troubles: troubles, answerTrouble: answerTrouble
  };
});
