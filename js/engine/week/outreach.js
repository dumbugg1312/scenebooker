/* Scene Booker — engine/week/outreach.js
 * SB.Outreach, the address list (design/spec/15-show-flow.md section 7). Owner: lane C.
 * "you can also create a address list and go flyer those addresses. those people are more likely to come to shows
 * because they feel seen and personally invited."
 *
 * state.player.addressList = [{ id, zoneId, gen, since, came, from }]   made lazily here (ensure); an old save has none
 *   gen   0 kids, 1 mid, 2 old heads          since  the day the name went on the list
 *   came  how many shows they came to after being flyered by hand        from   the show whose sheet they signed
 * state.outreach = { seen: { showId: day } }  shows whose sign-up sheet was already read (afterShow runs once a show)
 *
 *   ensure(state)                 -> the list (made when missing)
 *   list(state)                   -> a copy of the list
 *   size(state)                   -> how many names
 *   add(state, n, opts)           -> [entries]   opts { zoneId, gen: [k, m, o] shares or 0..2, day, from }
 *   hours(state)                  -> ADDRESS_RUN's hours: C.MARKET.LIST.base + perHead x names, at most maxHours
 *   expected(state, show, type)   -> the heads a ZINE, RADIO or ADDRESS_RUN brings to this show, on time (a number);
 *                                    Jobs writes show.promo.direct[type] = expected x the job's timing effect
 *   split(state, type)            -> [kids, mid, old] shares of those heads (sums to 1)
 *   afterShow(state, show)        -> records[]   a few names off the door's sign-up sheet (C.MARKET.LIST.perShow), and
 *                                    the names flyered for this show who came are counted. The night engine calls it.
 *   daily(state, day)             -> records[]   slow churn: people move (C.MARKET.LIST.churn a week)
 * Stream: 'outreach'.
 */
SB.module('Outreach', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;
  var TYPES = { ZINE: true, RADIO: true, ADDRESS_RUN: true };
  var EVEN = [0.3, 0.5, 0.2];          // gen split when nothing better is known (the crowd's usual shape)

  function M() { return C.MARKET || {}; }
  function L() { return M().LIST || { base: .5, perHead: .05, maxHours: 4, come: .35, perShow: [2, 6], churn: .02, max: 200 }; }
  function today(state) { return state.clock && typeof state.clock.day === 'number' ? state.clock.day : 0; }
  function num(x, d) { return typeof x === 'number' && x === x ? x : d; }
  function rng(state) { return SB.rng.stream(state, 'outreach'); }
  function pack(state) {
    try { return state.citySlug && SB.Cities && SB.Cities.isLoaded && SB.Cities.isLoaded(state.citySlug) ? SB.Cities.pack(state) : null; }
    catch (e) { return null; }
  }

  function ensure(state) {
    if (!state.player) state.player = {};
    if (!Array.isArray(state.player.addressList)) state.player.addressList = [];
    return state.player.addressList;
  }
  function peek(state) { return state.player && Array.isArray(state.player.addressList) ? state.player.addressList : []; }
  function book(state) {
    if (!state.outreach || typeof state.outreach !== 'object') state.outreach = { seen: {} };
    if (!state.outreach.seen || typeof state.outreach.seen !== 'object') state.outreach.seen = {};
    return state.outreach;
  }

  function list(state) { return U.copy(peek(state)); }
  function size(state) { return peek(state).length; }

  function pickGen(r, gen) {
    var shares = Array.isArray(gen) ? gen : EVEN, tot = shares[0] + shares[1] + shares[2], x = r.next() * (tot > 0 ? tot : 1);
    if (tot <= 0) shares = EVEN;
    if (x < shares[0]) return 0;
    if (x < shares[0] + shares[1]) return 1;
    return 2;
  }

  function add(state, n, opts) {
    var A = ensure(state), o = opts || {}, out = [], r = rng(state), i, e, room = L().max - A.length;
    n = Math.max(0, Math.min(Math.floor(num(n, 0)), room));
    for (i = 0; i < n; i++) {
      e = { id: U.newId(state, 'ad'), zoneId: o.zoneId || 'city',
            gen: typeof o.gen === 'number' ? U.clamp(Math.round(o.gen), 0, 2) : pickGen(r, o.gen),
            since: typeof o.day === 'number' ? o.day : today(state), came: 0, from: o.from || null };
      A.push(e); out.push(e);
    }
    return out;
  }

  function hours(state) {
    var l = L(), h = num(l.base, .5) + num(l.perHead, .05) * size(state);
    h = Math.min(num(l.maxHours, 4), h);
    return Math.max(num(l.base, .5), Math.ceil(h * 2) / 2);   // in half hours, like the other jobs
  }

  function regularsTotal(state) { return num(state.regulars && state.regulars.total, 0); }
  function sceneSize(state) { var p = pack(state); return num(p && p.scene && p.scene.size, 2400); }

  function split(state, type) {
    var A, g = [0, 0, 0], c = M()[type];
    if (type === 'ADDRESS_RUN') {
      A = peek(state);
      if (!A.length) return EVEN.slice();
      A.forEach(function (e) { g[U.clamp(num(e.gen, 1), 0, 2)] += 1; });
      return g.map(function (x) { return x / A.length; });
    }
    return c && c.reach && Array.isArray(c.reach.gen) ? c.reach.gen.slice() : EVEN.slice();
  }

  /* The heads it should bring, done on time. A name flyered by hand comes at LIST.come; one from another part of
   * town a little less (they have further to go). Zine and radio are shares of the people already at shows and of
   * the scene, a bit more for a show labelled BIG (the station and the zine make more of it). */
  function expected(state, show, type) {
    var c, r, z, heads = 0;
    if (!TYPES[type]) return 0;
    if (type === 'ADDRESS_RUN') {
      z = show && show.zoneId ? show.zoneId : 'city';
      peek(state).forEach(function (e) { heads += num(L().come, .35) * ((e.zoneId || 'city') === z ? 1 : 0.7); });
      return U.round(heads, 1);
    }
    c = M()[type]; r = c && c.reach ? c.reach : {};
    heads = regularsTotal(state) * num(r.regulars, 0) + sceneSize(state) * num(r.scene, 0);
    if (show && show.label === 'BIG') heads *= 1.25;
    else if (show && show.label === 'LOWKEY') heads *= 0.8;
    return U.round(heads, 1);
  }

  /* After the night: names off the sheet, and who of the flyered came. Once a show. */
  function afterShow(state, show) {
    var B, l = L(), r, n, heads, res, gen = null, added, d = today(state), flyered, out = [], text, came = 0;
    if (!show || !show.id) return out;
    B = book(state);
    if (B.seen[show.id] != null) return out;
    B.seen[show.id] = d;
    ensure(state);
    r = rng(state);
    res = show.result || show.night || {};
    heads = num(res.heads, null);
    /* those who were flyered by hand for this show: some came, and the list remembers */
    flyered = show.promo && show.promo.addressRun ? show.promo.addressRun : null;
    if (flyered && Array.isArray(flyered.ids)) {
      peek(state).forEach(function (e) {
        if (flyered.ids.indexOf(e.id) >= 0 && r.next() < num(l.come, .35)) { e.came = (e.came || 0) + 1; came++; }
      });
    }
    /* the sign-up sheet (door.sheet, on unless the player took it away) */
    if (!(show.door && show.door.sheet === false)) {
      n = r.int(l.perShow[0], l.perShow[1]);
      if (heads !== null) n = Math.min(n, Math.max(0, Math.round(heads / 5)));   // a room of ten does not fill a sheet
      if (res.byGen && res.byGen.length === 3) gen = res.byGen;
      added = add(state, n, { zoneId: show.zoneId || 'city', gen: gen, day: d, from: show.id });
      if (added.length) {
        text = SB.text.has('jobs.addressList.grew') ? SB.text.line('jobs.addressList.grew', { n: added.length }, SB.rng.stream(state, E.STREAM.TEXT)) : '';
        out.push({ t: E.REC.NEWS, k: 'ADDRESS_LIST', day: d, half: 'NIGHT', showId: show.id, text: SB.text.off ? '' : text, addresses: added.length, came: came });
      }
    }
    return out;
  }

  /* People move: each name has churn / 7 a day of going. Quiet: no record unless somebody went. */
  function daily(state, day) {
    var A = peek(state), r, p, keep, gone;
    if (!A.length) return [];
    r = rng(state);
    p = num(L().churn, .02) / 7;
    keep = A.filter(function () { return r.next() >= p; });
    gone = A.length - keep.length;
    if (!gone) return [];
    state.player.addressList = keep;
    return [];
  }

  return { ensure: ensure, list: list, size: size, add: add, hours: hours, expected: expected, split: split,
           afterShow: afterShow, daily: daily };
});
