/* Scene Booker — js/engine/world/crowd.js
 * SB.Crowd: the population by (zone, generation, genre), regulars won and lost, burnout load, the specialist or
 * all-rounder measure, weather, save quirks and the yearly turnover of the generations. Stream CROWD.
 * Owner: E3a. Spec: design/spec/02-engine.md 4.5, 7.6 (burnout), 7.20; 01-state.md 1 (zones, regulars, town, truth);
 * mechanics.md 6.
 */
SB.module('Crowd', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;
  var GENRES = E.GENRES;

  function rc(state) { return SB.rng.stream(state, E.STREAM.CROWD); }
  function week(state) { return state.clock ? state.clock.week : 0; }
  function today(state) { return state.clock ? state.clock.day : 0; }
  function half(state) { return (state.clock && state.clock.cursor && state.clock.cursor.half) || 'DAY'; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function packOf(state) { return SB.Cities.pack(state); }
  function zeros() { return [0, 1, 2].map(function () { return GENRES.map(function () { return 0; }); }); }

  function rec(state, t, extra, showId) {
    var r = { t: t, day: today(state), half: half(state), showId: showId || null, text: '' }, k;
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) r[k] = extra[k];
    return r;
  }

  function say(state, path, slots) {
    if (SB.text.off || !SB.text.has(path)) return '';
    return SB.text.line(path, slots || {}, SB.rng.stream(state, E.STREAM.TEXT));
  }

  function zoneOf(state, zoneId, where) {
    var z = state.zones && state.zones[zoneId];
    if (!z) SB.fail(where, 'unknown zone ' + zoneId);
    return z;
  }

  function regBy(state, zoneId) {
    var R = state.regulars;
    if (!R.by[zoneId]) R.by[zoneId] = zeros();
    return R.by[zoneId];
  }

  function recount(state) {
    var R = state.regulars, t = 0;
    Object.keys(R.by).forEach(function (z) { R.by[z].forEach(function (row) { row.forEach(function (x) { t += x; }); }); });
    R.total = r2(t);
    return R.total;
  }

  /* ------------------------------------------------------------------ */
  /* population                                                          */
  /* ------------------------------------------------------------------ */

  /** The live population of a zone: state.zones pop, with a seasonal town's summer crowd (pack zone `season`). */
  function cells(state, zoneId) {
    var z = zoneOf(state, zoneId, 'Crowd.cells'), mul = 1, P = packOf(state);
    var pz = P.derived && P.derived.zoneById ? P.derived.zoneById[zoneId] : null;
    if (pz && pz.season && pz.season.months && pz.season.months.indexOf(SB.time.month(today(state))) >= 0) mul = pz.season.mul || 1;
    return z.pop.map(function (row) { return row.map(function (x) { return x * mul; }); });
  }

  /* ------------------------------------------------------------------ */
  /* focus and regulars                                                  */
  /* ------------------------------------------------------------------ */

  function computeFocus(state) {
    var recent = (state.player && state.player.recentGenres) || [], n = 0, share = {}, v = 0;
    recent.slice(-C.FOCUS.shows).forEach(function (gs) { (gs || []).forEach(function (g) { share[g] = (share[g] || 0) + 1; n++; }); });
    var genres = [];
    Object.keys(share).forEach(function (g) {
      var s = share[g] / n;
      v += s * s;
      if (s >= 0.2) genres.push(g);
    });
    genres.sort(function (a, b) { return share[b] - share[a]; });
    if (!n) return { value: 0, kind: 'BETWEEN', genres: [] };
    return { value: r3(v), kind: v >= C.FOCUS.specialist ? 'SPECIALIST' : (v <= C.FOCUS.allrounder ? 'ALLROUNDER' : 'BETWEEN'),
             genres: genres };
  }

  function focus(state) {
    var f = state.player && state.player.focus;
    return f ? { value: f.value, kind: f.kind, genres: (f.genres || []).slice() } : computeFocus(state);
  }

  function lastShowDay(state) {
    var d = null;
    Object.keys(state.shows || {}).forEach(function (sid) {
      var s = state.shows[sid];
      if (s.status === 'PLAYED' && (d === null || s.day > d)) d = s.day;
    });
    return d;
  }

  function weeksIdle(state) {
    var lw = state.player && state.player.lastShowWeek, d;
    if (lw === null || lw === undefined) { d = lastShowDay(state); lw = d === null ? null : SB.time.week(d); }
    return lw === null ? null : week(state) - lw;
  }

  function regulars(state) {
    var R = state.regulars, byGen = [0, 0, 0], byGenre = {}, byZone = [], f = focus(state), total = R.total || 0;
    Object.keys(R.by).forEach(function (zid) {
      var n = 0;
      R.by[zid].forEach(function (row, g) {
        row.forEach(function (x, s) { byGen[g] += x; byGenre[GENRES[s]] = (byGenre[GENRES[s]] || 0) + x; n += x; });
      });
      if (n >= 0.5) byZone.push({ zoneId: zid, name: state.zones[zid] ? state.zones[zid].name : zid, n: Math.round(n) });
    });
    var genres = Object.keys(byGenre).filter(function (g) { return byGenre[g] >= 0.5; })
      .map(function (g) { return { genre: g, n: Math.round(byGenre[g]) }; })
      .sort(function (a, b) { return b.n - a.n; });
    var idle = weeksIdle(state);
    var drifting = idle !== null && idle > C.REG_LOSS.idleAfterWeeks ? Math.round(total * C.REG_LOSS.idlePerWeek) : 0;
    return {
      total: Math.round(total), byGen: byGen.map(Math.round), byGenre: genres, byZone: byZone,
      floor: { lo: Math.round(total * C.REG_RATE * C.REG_FLOOR[f.kind] * 0.6), hi: Math.round(total * C.REG_RATE * 0.9) },
      faces: (R.faces || []).slice(), drifting: drifting, kind: f.kind,
      mailingList: (state.player && state.player.mailingList) || 0
    };
  }

  /** byCell: { zoneId: [[12], [12], [12]] }, or one 3 x 12 table for the city. -> heads added */
  function addRegulars(state, byCell, why) {
    if (!byCell) return 0;
    var map = Array.isArray(byCell) ? { city: byCell } : byCell, added = 0;
    Object.keys(map).forEach(function (zid) {
      if (!state.zones[zid]) SB.fail('Crowd.addRegulars', 'unknown zone ' + zid);
      var t = regBy(state, zid);
      map[zid].forEach(function (row, g) {
        row.forEach(function (x, s) { if (x > 0 && isFinite(x)) { t[g][s] = r3(t[g][s] + x); added += x; } });
      });
    });
    recount(state);
    return r2(added);
  }

  function regularsCame(state, showId) {
    var s = state.shows && state.shows[showId];
    if (!s) return 0;
    var res = s.result || {}, d = res.demand || (s.night && s.night.demand) || null;
    var br = res.byReason || (d && d.byReason) || {};
    var n = typeof br.REGULAR === 'number' ? br.REGULAR : 0;
    if (d && d.heads && res.heads) n *= Math.min(1, res.heads / d.heads);
    return n;
  }

  /** share 0..1. filter: { came: showId } | { gens, genres } | null. -> heads lost */
  function loseRegulars(state, share, filter, why) {
    var R = state.regulars, lost = 0, total = R.total || 0, frac = U.clamp(share || 0, 0, 1);
    if (total <= 0 || frac <= 0) return 0;
    if (filter && filter.came) {
      var came = regularsCame(state, filter.came);
      frac = U.clamp(frac * came / total, 0, 1);
    }
    Object.keys(R.by).forEach(function (zid) {
      R.by[zid].forEach(function (row, g) {
        if (filter && filter.gens && filter.gens.indexOf(g) < 0) return;
        row.forEach(function (x, s) {
          if (filter && filter.genres && filter.genres.indexOf(GENRES[s]) < 0) return;
          var d = x * frac;
          row[s] = r3(x - d); lost += d;
        });
      });
    });
    recount(state);
    return r2(lost);
  }

  /* ------------------------------------------------------------------ */
  /* burnout load (7.6)                                                  */
  /* ------------------------------------------------------------------ */

  function aff(state, s, t, g) {
    if (s === t) return 1;
    var a = C.AFFINITY[E.GENRE_INDEX[s]][E.GENRE_INDEX[t]], P = packOf(state);
    (P.tilt || []).forEach(function (x) {
      if (x.fan === s && x.band === t && (x.gen === undefined || x.gen === null || x.gen === g)) a += x.d;
    });
    ((state.truth && state.truth.quirks) || []).forEach(function (q) {
      if ((q.fan === s && q.band === t) || (q.both && q.fan === t && q.band === s)) a += q.d;
    });
    return U.clamp(a, 0, 1.2);
  }

  function bandG(state, b) {
    if (SB.Bands && typeof SB.Bands.gen === 'function') return SB.Bands.gen(state, b.id);
    var y = SB.time.year(today(state)), ages = b.members.map(function (m) { var p = state.people[m.personId]; return p ? y - p.born : 28; });
    ages.sort(function (a, c) { return a - c; });
    var med = ages.length ? ages[Math.floor(ages.length / 2)] : 28;
    var p = med < C.KIDS_BAND_AGE ? C.GEN_PROFILE.KIDS : (med >= C.OLD_BAND_AGE ? C.GEN_PROFILE.OLD : C.GEN_PROFILE.MIDDLE);
    var x = (b.hid && b.hid.cross) || 0;
    return [0, 1, 2].map(function (g) { return (1 - x) * p[g] + x * C.GEN_PROFILE.EVERYONE[g]; });
  }

  function fitOf(state, bandIds, gen, genre) {
    var best = 0;
    bandIds.forEach(function (bid) {
      var b = state.bands[bid];
      if (!b) return;
      var a = aff(state, genre, b.genre, gen);
      if (b.genre2) a = (1 - C.SECOND_GENRE) * a + C.SECOND_GENRE * aff(state, genre, b.genre2, gen);
      best = Math.max(best, a * bandG(state, b)[gen]);
    });
    return best;
  }

  /* fitOf with the bands' profiles and the affinities remembered for one call (the same numbers, computed once) */
  function fitCached(state, bandIds, gen, genre, memo) {
    var best = 0, i, b, a, G, k;
    function affM(s, t) { k = s + '|' + t + '|' + gen; if (!(k in memo.A)) memo.A[k] = aff(state, s, t, gen); return memo.A[k]; }
    for (i = 0; i < bandIds.length; i++) {
      b = state.bands[bandIds[i]];
      if (!b) continue;
      a = affM(genre, b.genre);
      if (b.genre2) a = (1 - C.SECOND_GENRE) * a + C.SECOND_GENRE * affM(genre, b.genre2);
      G = memo.G[b.id] || (memo.G[b.id] = bandG(state, b));
      best = Math.max(best, a * G[gen]);
    }
    return best;
  }

  /* ---- looking ahead (C.AHEAD): a bigger similar show on one of the next few nights ---- */

  function announced(s) { return !!(s.promo && s.promo.announce !== null && s.promo.announce !== undefined); }

  /* a show's size as the public sees it: the draw of its public tier (another booker's `tier`, or the best tierPublic on
   * the player's bill) */
  function showTier(state, s) {
    var t = 0, slots, i, b;
    if (!s.bill) return typeof s.tier === 'number' && s.tier === s.tier ? s.tier : 0;
    slots = s.bill.slots || [];
    for (i = 0; i < slots.length; i++) {
      b = state.bands && state.bands[slots[i].bandId];
      if (b && typeof b.tierPublic === 'number' && b.tierPublic > t) t = b.tierPublic;
    }
    return t;
  }
  function tierSize(t) {
    t = typeof t === 'number' && t === t ? Math.floor(t) : 0;
    return t >= 1 ? C.TIERS[Math.min(t, C.TIERS.length) - 1] : C.AHEAD.tier0;
  }
  /* 0 when theirs is no bigger than mine, 1 from AHEAD.full times mine */
  function bigger(theirTier, myTier) {
    var mine = Math.max(1e-9, tierSize(myTier)), span = Math.max(1e-9, C.AHEAD.full - 1);
    return U.clamp((tierSize(theirTier) / mine - 1) / span, 0, 1);
  }

  /* The shows 1 to AHEAD.days.length nights after `day` in the zone that the public knows about (other bookers' shows not
   * merely held, the player's own once announced), each with its weight: by the night, x how much bigger than a show of
   * public tier `tier`. No tier, no forward part. */
  function aheadOf(state, zoneId, day, tier) {
    var out = [], D = C.AHEAD.days, shows = state.shows || {}, others = state.otherShows || [], sid, s, i, o, a, w;
    if (typeof tier !== 'number' || tier !== tier) return out;
    for (sid in shows) {
      s = shows[sid]; a = s.day - day;
      if (!(a >= 1 && a <= D.length) || s.status === 'CANCELLED' || s.status === 'DRAFT' || s.zoneId !== zoneId || !s.bill || !announced(s)) continue;
      w = D[a - 1] * bigger(showTier(state, s), tier) * C.AHEAD.w;
      if (w > 0) out.push({ bands: (s.bill.slots || []).map(function (sl) { return sl.bandId; }), w: w });
    }
    for (i = 0; i < others.length; i++) {
      o = others[i]; a = o.day - day;
      if (!(a >= 1 && a <= D.length) || o.zoneId !== zoneId || o.status === 'HELD' || o.status === 'CANCELLED') continue;
      w = D[a - 1] * bigger(showTier(state, o), tier) * C.AHEAD.w;
      if (w > 0) out.push({ bands: o.bands || [], w: w });
    }
    return out;
  }

  /* SPEC?: not in 02-engine. What the interface may warn of before a date is chosen, from public numbers only (the
   * genre affinity anyone would assume, public tiers, shows the public knows about): a similar show the night before, and
   * a bigger similar show on one of the AHEAD.days.length nights after.
   * -> { before: [{ day, roomId, room }], after: [{ day, roomId, room }] } */
  function near(state, zoneId, bandIds, day) {
    var mine = [], tier = 0, out = { before: [], after: [] }, shows = state.shows || {}, others = state.otherShows || [], sid, s, i, o, a, b;
    (bandIds || []).forEach(function (id) {
      var bd = state.bands && state.bands[id];
      if (!bd) return;
      if (mine.indexOf(bd.genre) < 0) mine.push(bd.genre);
      if (typeof bd.tierPublic === 'number' && bd.tierPublic > tier) tier = bd.tierPublic;
    });
    function pubAff(fan, band) {
      var v = SB.Notebook && typeof SB.Notebook.pub === 'function' ? SB.Notebook.pub(state, 'aff:' + fan + ':' + band) : null;
      if (typeof v !== 'number') v = fan === band ? 1 : C.AFFINITY[E.GENRE_INDEX[fan]][E.GENRE_INDEX[band]];
      return typeof v === 'number' ? v : 0;
    }
    function similar(genres) {
      var j, k;
      for (j = 0; j < mine.length; j++) for (k = 0; k < genres.length; k++) {
        if (E.GENRE_INDEX[genres[k]] !== undefined && pubAff(mine[j], genres[k]) >= C.AHEAD.similar) return true;
      }
      return false;
    }
    function put(list, d, roomId) {
      var r = roomId && state.rooms && state.rooms[roomId];
      list.push({ day: d, roomId: roomId || null, room: r ? r.name : '' });
    }
    function check(d, roomId, genres, t, isPublic) {
      a = d - day;
      if (a === -1 && similar(genres)) put(out.before, d, roomId);
      else if (a >= 1 && a <= C.AHEAD.days.length && isPublic && bigger(t, tier) > 0 && similar(genres)) put(out.after, d, roomId);
    }
    if (!mine.length) return out;
    for (sid in shows) {
      s = shows[sid];
      if (s.status === 'CANCELLED' || s.status === 'DRAFT' || s.zoneId !== zoneId || !s.bill) continue;
      check(s.day, s.roomId, (s.bill.slots || []).map(function (sl) { b = state.bands && state.bands[sl.bandId]; return b ? b.genre : null; }).filter(Boolean),
            showTier(state, s), announced(s));
    }
    for (i = 0; i < others.length; i++) {
      o = others[i];
      if (o.zoneId !== zoneId || o.status === 'HELD' || o.status === 'CANCELLED') continue;
      check(o.day, o.roomId, (o.genres && o.genres.length ? o.genres : (o.bands || []).map(function (id) { b = state.bands && state.bands[id]; return b ? b.genre : null; }).filter(Boolean)),
            showTier(state, o), true);
    }
    out.before.sort(function (x, y) { return x.day - y.day; });
    out.after.sort(function (x, y) { return x.day - y.day; });
    return out;
  }

  /* tier (optional): the public tier of the show the load is for; with it, the forward part (aheadOf) is added */
  function load(state, zoneId, gen, genre, day, tier) {
    var z = zoneOf(state, zoneId, 'Crowd.load'), L = 0, feeder = z.kind === 'FEEDER' ? C.FEEDER_SHOW.burnout : 1;
    /* Called for every generation and genre of every forecast, so it reads only the shows inside the burn window
     * (a cheap day test first) and builds nothing for the rest. Same sum, same order as before. */
    function inWindow(d) { var ago = day - d; return ago > 0 && ago <= C.BURN_WINDOW; }
    function add(d, bandIds, own) {
      var ago = day - d;
      L += fitOf(state, bandIds, gen, genre) * (1 - ago / C.BURN_WINDOW) * (own ? C.BURN_OWN : 1) * feeder;
    }
    var shows = state.shows || {}, sid, s, others = state.otherShows || [], i, o;
    for (sid in shows) {
      s = shows[sid];
      if (!inWindow(s.day) || s.status === 'CANCELLED' || s.status === 'DRAFT' || s.zoneId !== zoneId || !s.bill) continue;
      add(s.day, (s.bill.slots || []).map(function (sl) { return sl.bandId; }), true);
    }
    for (i = 0; i < others.length; i++) {
      o = others[i];
      if (!inWindow(o.day) || o.zoneId !== zoneId || o.status === 'HELD' || o.status === 'CANCELLED') continue;
      add(o.day, o.bands || [], false);
    }
    var A = aheadOf(state, zoneId, day, tier);
    for (i = 0; i < A.length; i++) L += fitOf(state, A[i].bands, gen, genre) * A[i].w * feeder;
    return r3(L);
  }

  /* SPEC?: not in 02-engine 4.5. `load` for every generation and genre of one zone in a single pass over the shows:
   * loads(state, zoneId, day)[g][s] === load(state, zoneId, g, GENRES[s], day), same sums in the same order. A caller
   * that needs the whole table (Model's burnout, which today calls `load` 36 times per zone per forecast) reads it
   * here once instead of scanning every show 36 times. */
  function loads(state, zoneId, day, tier) {
    var z = zoneOf(state, zoneId, 'Crowd.loads'), feeder = z.kind === 'FEEDER' ? C.FEEDER_SHOW.burnout : 1, hits = [], A = aheadOf(state, zoneId, day, tier),
        shows = state.shows || {}, sid, s, others = state.otherShows || [], i, o, ago, g, k, L, out = [], memo = { G: {}, A: {} };
    function inWindow(d) { ago = day - d; return ago > 0 && ago <= C.BURN_WINDOW; }
    for (sid in shows) {
      s = shows[sid];
      if (!inWindow(s.day) || s.status === 'CANCELLED' || s.status === 'DRAFT' || s.zoneId !== zoneId || !s.bill) continue;
      hits.push({ bands: (s.bill.slots || []).map(function (sl) { return sl.bandId; }), ago: ago, own: true });
    }
    for (i = 0; i < others.length; i++) {
      o = others[i];
      if (!inWindow(o.day) || o.zoneId !== zoneId || o.status === 'HELD' || o.status === 'CANCELLED') continue;
      hits.push({ bands: o.bands || [], ago: ago, own: false });
    }
    for (g = 0; g < 3; g++) {
      out.push([]);
      for (k = 0; k < GENRES.length; k++) {
        L = 0;
        for (i = 0; i < hits.length; i++) {
          L += fitCached(state, hits[i].bands, g, GENRES[k], memo) * (1 - hits[i].ago / C.BURN_WINDOW) * (hits[i].own ? C.BURN_OWN : 1) * feeder;
        }
        for (i = 0; i < A.length; i++) L += fitCached(state, A[i].bands, g, GENRES[k], memo) * A[i].w * feeder;
        out[g].push(r3(L));
      }
    }
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* faces, all-ages count                                               */
  /* ------------------------------------------------------------------ */

  /* SPEC?: the spec says six regulars have faces but not when each appears. One face shows for every ten
   * regulars, up to REGULAR_FACES, in the order WorldGen made them. */
  function updateFaces(state) {
    var R = state.regulars, want = Math.min(C.REGULAR_FACES, Math.floor((R.total || 0) / 10));
    if (!R.faces) R.faces = [];
    if (R.faces.length >= want) return;
    Object.keys(state.people || {}).forEach(function (pid) {
      var p = state.people[pid];
      if (R.faces.length >= want || p.roles.indexOf('REGULAR') < 0 || !p.regularType || p.state !== 'ACTIVE') return;
      if (R.faces.indexOf(pid) < 0) R.faces.push(pid);
    });
  }

  function countAllAges(state, id, day) {
    var T = state.truth;
    if (!T.allAgesDays) T.allAgesDays = [];
    if (T.allAgesDays.some(function (x) { return x.id === id; })) return;
    T.allAgesDays.push({ id: id, day: day });
    var y = SB.time.year(day);
    state.town.allAges[y] = (state.town.allAges[y] || 0) + 1;
  }

  /* ------------------------------------------------------------------ */
  /* four regulars with names (round 3, B6)                              */
  /* ------------------------------------------------------------------ */

  /* state.regulars.named = [{ personId, handle, since, shows, missed, last, lastShow, lastHow, turned, missFit, gone, cut,
   * fromList }]: the game's named regulars, built on the first call (an old save too) from the REGULAR people WorldGen made.
   * since: the day they first came (null until then: they are not known yet); shows: the player's shows they came to;
   * missed: the player's shows in a row they missed since they were known; last / lastShow: the day and id of the last one
   * they came to; lastHow: that night's verdict; turned: nights left outside at a full door (not counted on a night the
   * player passed the notebook down the line); gone: null | { week, day, why, text }; cut: a cut-out id (SB.Cutouts, when
   * the art is loaded) kept for the feed and the folder; fromList: the show whose notebook list they were on, or null.
   * state.regulars.listed = null | { personId, showId, day, room }: somebody from that list, who comes to the next show.
   * Whether a regular comes is a pure draw (SB.rng.hash of the seed, the person and the show), so doorLines, afterShow
   * and the feed agree however often they ask. */
  var TURNED_TO_LEAVE = 2;          // move to config: nights left outside at a full door before a regular stops coming
  var LONG_GAP_DAYS = 42;           // move to config: a regular back after this long reads as LONG_TIME at the door
  var DOOR_LINES = 2;               // move to config: named regulars said at the door, at most
  var LIST_EXTRA = 1;               // move to config: how many past C.REGULARS_NAMED.n the notebook's list may add
  var CUT_ROLES = [['kids', 'standing'], ['standing', 'adult', 'line'], ['older', 'standing']];
  var GOOD_HOW = { GOOD: 1, TALKED: 1, WALL: 1 }, BAD_HOW = { ROUGH: 1, THIN: 1 }, EMPTY_N = [];

  function namedConf() {
    var N = C.REGULARS_NAMED || {};
    return { n: N.n || 4, miss: N.missToLeave || 3, turned: N.turnedToLeave || TURNED_TO_LEAVE };
  }
  function seedOf(state) { return String(state.seed === undefined ? '' : state.seed); }
  function unit(state, key) { return (SB.rng.hash(seedOf(state) + ':regulars:' + key) % 1000003) / 1000003; }
  function firstName(p) { return (p && (p.first || p.nick)) || 'somebody'; }
  function isActive(p) { return !!p && (!p.state || p.state === 'ACTIVE'); }
  function namedList(state) {
    var R = state.regulars;
    if (!R) return null;
    if (!Array.isArray(R.named)) R.named = [];
    return R.named;
  }
  function liveNamed(state) { return (namedList(state) || []).filter(function (e) { return !e.gone; }); }
  function entryOf(state, pid) {
    var L = state.regulars && Array.isArray(state.regulars.named) ? state.regulars.named : EMPTY_N, i;
    for (i = 0; i < L.length; i++) if (L[i].personId === pid) return L[i];
    return null;
  }

  /* a cut-out from the existing pools for one regular: by generation, one person to a picture, none another named regular
   * has. Reads SB.Cutouts (art data) only when it is loaded; null otherwise (the screens pick the same way). */
  function cutOf(state, pid, used) {
    var p = state.people && state.people[pid], cuts = typeof SB.Cutouts === 'object' && SB.Cutouts && SB.Cutouts.length ? SB.Cutouts : null, roles, pool = [], i, e;
    if (!cuts) return null;
    e = entryOf(state, pid);
    if (e && e.cut) return e.cut;
    roles = CUT_ROLES[p && (p.gen === 0 || p.gen === 1 || p.gen === 2) ? p.gen : 1];
    used = used || (namedList(state) || []).map(function (x) { return x.cut; }).filter(Boolean);
    for (i = 0; i < roles.length && !pool.length; i++) {
      pool = cuts.filter(function (k) { return k.role === roles[i] && (k.frame === 'full' || k.frame === 'waist' || k.frame === 'close') && used.indexOf(k.id) < 0; });
    }
    if (!pool.length) return null;
    return pool[SB.rng.hash(seedOf(state) + ':regcut:' + pid) % pool.length].id;
  }

  function handleFor(state, pid, taken) {
    var h = SB.Feed && typeof SB.Feed.personHandle === 'function' ? SB.Feed.personHandle(state, pid) : 'regular' + pid, out = h, k = 2;
    while (taken.indexOf(out) >= 0) out = h + k++;
    return out;
  }

  function newEntry(state, pid) {
    var L = namedList(state);
    return { personId: pid, handle: handleFor(state, pid, L.map(function (e) { return e.handle; })), since: null, shows: 0, missed: 0, last: null,
             lastShow: null, lastHow: null, turned: 0, missFit: 0, gone: null, cut: cutOf(state, pid), fromList: null, met: null };
  }

  /* REGULAR people nobody has named yet, in a fixed seeded order; with none left, WorldGen makes one */
  function spares(state, not) {
    var used = {}, out;
    (namedList(state) || []).forEach(function (e) { used[e.personId] = 1; });
    if (state.regulars.listed && state.regulars.listed.personId) used[state.regulars.listed.personId] = 1;
    (not || []).forEach(function (id) { used[id] = 1; });
    out = Object.keys(state.people || {}).filter(function (id) {
      var p = state.people[id];
      return !used[id] && isActive(p) && (p.roles || []).indexOf('REGULAR') >= 0;
    });
    out.sort(function (a, b) { return SB.rng.hash(seedOf(state) + ':regpick:' + a) - SB.rng.hash(seedOf(state) + ':regpick:' + b) || (a < b ? -1 : 1); });
    return out;
  }
  function spare(state, not) {
    var s = spares(state, not), types, ty, g, r;
    if (s.length) return s[0];
    if (!SB.WorldGen || typeof SB.WorldGen.person !== 'function') return null;
    r = SB.rng.stream(state, 'crowd:named');
    types = E.REGULAR_TYPE ? Object.keys(E.REGULAR_TYPE).filter(function (x) { return x !== 'SAILOR' && x !== 'OUT_OF_TOWNER'; }) : ['EVERYTHING'];
    ty = r.pick(types);
    g = ty === 'KID_WITH_RIDE' ? 0 : (ty === 'OLD_HEAD' ? 2 : (ty === 'EVERYTHING' ? r.int(0, 2) : 1));
    return SB.WorldGen.person(state, { roles: ['REGULAR'], gen: g, zoneId: 'city', regularType: ty });
  }
  function fill(state) {
    var N = namedConf(), L = namedList(state), pid, guard = 0;
    if (!L) return;
    while (liveNamed(state).length < N.n && guard++ < 12) {
      pid = spare(state);
      if (!pid) break;
      L.push(newEntry(state, pid));
    }
  }

  /** named(state) -> the game's named regulars still coming (C.REGULARS_NAMED.n of them), copies, in the order they were
   *  named; built on the first call. named(state, { all: true }) also lists the ones who stopped coming. */
  function named(state, opts) {
    if (!state.regulars) return [];
    namedList(state);
    fill(state);
    return (opts && opts.all ? state.regulars.named : liveNamed(state)).map(function (e) { return U.copy(e); });
  }
  /* the day a named regular was first met: at a show they came to (since), or at the door of a night still going (met) */
  function metDay(e) {
    var a = typeof e.since === 'number' ? e.since : null, b = typeof e.met === 'number' ? e.met : null;
    return a === null ? b : (b === null ? a : Math.min(a, b));
  }
  /** known(state) -> copies of the named regulars the player has met (came to a show, or stood at the door of one), gone
   *  ones too, newest known first. Reads only: an old save with no list yet has nobody known. */
  function known(state) {
    var L = state.regulars && Array.isArray(state.regulars.named) ? state.regulars.named : EMPTY_N;
    return L.filter(function (e) { return e.shows > 0 || metDay(e) !== null; }).map(function (e) { return U.copy(e); })
      .sort(function (a, b) { return (b.gone ? 0 : 1) - (a.gone ? 0 : 1) || (metDay(b) || 0) - (metDay(a) || 0); });
  }
  /** tally(state, showId) -> { before, after, came: [personId], left: [personId], names: [first name] }: how many named regulars
   *  were coming before that show and after it, counted from the same list the folder shows (known), who came to it and who
   *  stopped coming that night. The ratings read this, so the count and the names are the folder's. Reads only. */
  function tally(state, showId) {
    var show = state.shows && state.shows[showId], L = state.regulars && Array.isArray(state.regulars.named) ? state.regulars.named : EMPTY_N,
        out = { before: 0, after: 0, came: [], left: [], names: [] }, day;
    if (!show || typeof show.day !== 'number') return out;
    day = show.day;
    L.forEach(function (e) {
      var m = metDay(e), p = state.people && state.people[e.personId];
      if (m === null || (e.shows <= 0 && !e.met)) return;
      if (m < day && (!e.gone || (e.gone.day >= day))) out.before++;
      if (m <= day && (!e.gone || e.gone.day > day)) out.after++;
      if (e.lastShow === showId) { out.came.push(e.personId); out.names.push(firstName(p)); }
      if (e.gone && e.gone.day === day && e.lastShow !== showId) out.left.push(e.personId);
    });
    return out;
  }
  /** namedOf(state, personId) -> a copy of that person's named-regular entry, or null. Reads only. */
  function namedOf(state, pid) { var e = pid ? entryOf(state, pid) : null; return e ? U.copy(e) : null; }
  /** cameTo(state, showId) -> copies of the named regulars who came to that show (it is their last one). Reads only. */
  function cameTo(state, showId) {
    var L = state.regulars && Array.isArray(state.regulars.named) ? state.regulars.named : EMPTY_N;
    return L.filter(function (e) { return showId && e.lastShow === showId; }).map(function (e) { return U.copy(e); });
  }

  function billIds(show) { return ((show && show.bill && show.bill.slots) || []).map(function (sl) { return sl.bandId; }).filter(Boolean); }

  /* how well a bill fits one regular, 0..1: their two loved genres against the bands, at their generation */
  function fitFor(state, show, p) {
    var ids = billIds(show).filter(function (id) { return state.bands && state.bands[id]; }), loves = (p && p.taste && p.taste.loves) || [], fit = 0, g = p && (p.gen === 0 || p.gen === 1 || p.gen === 2) ? p.gen : 1;
    if (!ids.length) return 0;
    loves.forEach(function (genre) { if (E.GENRE_INDEX[genre] !== undefined) fit = Math.max(fit, fitOf(state, ids, g, genre)); });
    if (p && p.regularType === 'EVERYTHING') fit = Math.max(fit, 0.7);
    return U.clamp(fit, 0, 1);
  }
  function wantP(state, show, e) {
    var p = state.people && state.people[e.personId], fit, wont, x;
    if (!isActive(p)) return 0;
    fit = fitFor(state, show, p);
    wont = p.taste && p.taste.wont && billIds(show).some(function (id) { var b = state.bands && state.bands[id]; return b && b.genre === p.taste.wont; });
    x = 0.3 + 0.55 * fit + (GOOD_HOW[e.lastHow] ? 0.08 : (BAD_HOW[e.lastHow] ? -0.12 : 0)) - (wont ? 0.2 : 0);
    if (p.regularType === 'OUT_OF_TOWNER') x *= 0.75;
    return U.clamp(x, 0.1, 0.95);
  }
  /* the list from a full door's notebook is met at the next show: in the place of somebody named but never met, or as one
   * more than the four (LIST_EXTRA) when all four already come; fill() makes no new ones until there are fewer than four */
  function placeable(state) {
    var N = namedConf(), live = liveNamed(state);
    return live.length < N.n + LIST_EXTRA || live.some(function (e) { return e.shows === 0; });
  }

  /* tonight(state, show) -> { wants: [entry], door: [entry], listed: { personId, room } | null }, pure */
  function tonight(state, show) {
    var live = liveNamed(state).slice(), R = state.regulars, L = R && R.listed, listed = null, wants, door;
    live.sort(function (a, b) { return unit(state, 'order:' + show.id + ':' + a.personId) - unit(state, 'order:' + show.id + ':' + b.personId); });
    wants = live.filter(function (e) { return unit(state, 'come:' + e.personId + ':' + show.id) < wantP(state, show, e); });
    if (L && L.personId && L.showId !== show.id && state.people && isActive(state.people[L.personId]) && placeable(state)) listed = { personId: L.personId, room: L.room || '' };
    door = wants.slice(0, Math.max(0, DOOR_LINES - (listed ? 1 : 0)));
    return { wants: wants, door: door, listed: listed };
  }

  function doorKind(show, e) {
    if (e.shows === 0) return 'NEW';
    if (e.missed >= 2 || (typeof e.last === 'number' && typeof show.day === 'number' && show.day - e.last > LONG_GAP_DAYS)) return 'LONG_TIME';
    return e.missed === 1 ? 'BACK' : 'FIRST';
  }
  function topBand(state, show) {
    var n = SB.Jobs && typeof SB.Jobs.showName === 'function' ? SB.Jobs.showName(state, show) : null;
    return n || 'the band';
  }
  function roomName(state, show) { var r = show && show.roomId && state.rooms ? state.rooms[show.roomId] : null; return r ? r.name : 'the show'; }
  /* a regulars line, picked the same way every time it is asked for (a free-standing generator off the seed) */
  function regLine(state, path, slots, key) {
    var full = 'feed.regulars.' + path;
    if (SB.text.off || !SB.text.has(full)) return '';
    return SB.text.line(full, slots, SB.rng.make(seedOf(state) + ':regline:' + key));
  }
  function regSlots(state, show, pid, extra) {
    var p = state.people && state.people[pid], o = { name: firstName(p), room: roomName(state, show), band: topBand(state, show),
      town: (state.zones && state.zones.city && state.zones.city.name) || 'town', n: 0, dow: typeof show.day === 'number' ? SB.time.fmt(show.day, 'dow').toLowerCase() : 'night' }, k;
    for (k in extra || {}) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  /** doorLines(state, showId) -> at most two { text, personId } for the named regulars who come tonight, said as the doors
   *  open (the night engine's hook). The same answer however often it is asked. */
  function doorLines(state, showId) {
    var show = state.shows && state.shows[showId], T, out = [], fixed, night;
    if (!show || !state.regulars || !billIds(show).length) return out;
    namedList(state); fill(state);
    T = tonight(state, show);
    night = show.night && typeof show.night === 'object' ? show.night : null;
    /* on a night that is going, the first answer is kept: whoever stood at the door is the same people at the end of the
     * night, in the folder and in the feed, whatever the draw would say by then */
    fixed = night && Array.isArray(night.regDoor) ? night.regDoor : null;
    if (fixed) T.door = fixed.map(function (pid) { return entryOf(state, pid); }).filter(function (e) { return e && !e.gone; });
    else if (night) night.regDoor = T.door.map(function (e) { return e.personId; });
    if (night) T.door.forEach(function (e) { if (typeof e.met !== 'number' && !(e.shows > 0)) e.met = typeof show.day === 'number' ? show.day : today(state); });
    if (T.listed) out.push({ text: regLine(state, 'DOOR.LIST', regSlots(state, show, T.listed.personId, { room: T.listed.room || roomName(state, show) }), T.listed.personId + ':' + showId), personId: T.listed.personId });
    T.door.forEach(function (e) {
      out.push({ text: regLine(state, 'DOOR.' + doorKind(show, e), regSlots(state, show, e.personId), e.personId + ':' + showId), personId: e.personId });
    });
    return out.slice(0, DOOR_LINES);
  }

  function goneWhy(state, e) {
    var p = state.people && state.people[e.personId], u = unit(state, 'why:' + e.personId);
    if (e.turned >= namedConf().turned) return 'TURNED_AWAY';
    if ((p && p.regularType === 'OUT_OF_TOWNER') || u < 0.25) return 'MOVED';
    return e.missed > 0 && e.missFit / e.missed < 0.45 ? 'NOT_MY_BANDS' : 'BUSY';
  }
  function goodbye(state, show, e, why) {
    var p = state.people && state.people[e.personId], room = e.lastShow && state.shows && state.shows[e.lastShow] ? roomName(state, state.shows[e.lastShow]) : roomName(state, show),
        slots = regSlots(state, show, e.personId, { room: room }), text = regLine(state, 'GONE.' + why, slots, e.personId + ':gone');
    e.gone = { week: week(state), day: today(state), why: why, text: text };
    if (SB.Mail && typeof SB.Mail.post === 'function' && (text || SB.text.off)) {
      SB.Mail.post(state, { kind: 'REGULAR', fromId: e.personId, fromName: firstName(p), subject: regLine(state, 'SUBJECT', slots, e.personId + ':subj'),
                            body: text, day: today(state), refs: { showId: show.id } });
    }
  }

  /* after one of the player's shows: who came, who was left outside, who has stopped coming, the notebook's list */
  function namedAfter(state, show, outcome, verdict) {
    var R = state.regulars, N = namedConf(), T, ta = Math.max(0, outcome.turnedAway || 0), heads = Math.max(0, outcome.heads || 0), listTaken = !!(show.night && show.night.listTaken),
        inDoor = {}, wanted = {}, L, out = [], place, e, pid, i;
    if (!R || !show.id || !state.shows || state.shows[show.id] !== show || !billIds(show).length) return out;
    namedList(state); fill(state);
    T = tonight(state, show);
    T.door.forEach(function (x) { inDoor[x.personId] = 1; });
    T.wants.forEach(function (x) { wanted[x.personId] = 1; });
    /* anybody the door lines named on the night itself came, whatever the draw says now */
    ((show.night && Array.isArray(show.night.regDoor)) ? show.night.regDoor : EMPTY_N).forEach(function (pid) { var x = entryOf(state, pid); if (x && !x.gone) { inDoor[pid] = 1; wanted[pid] = 1; } });
    liveNamed(state).forEach(function (x) {
      var p = state.people && state.people[x.personId];
      if (wanted[x.personId]) {
        if (!inDoor[x.personId] && ta > 0 && unit(state, 'outside:' + x.personId + ':' + show.id) < ta / Math.max(1, heads + ta)) {
          if (!listTaken) x.turned = (x.turned || 0) + 1;           // the notebook went down the line: nobody holds it against you
          return;
        }
        if (x.since === null || x.since === undefined) x.since = show.day;
        x.shows = (x.shows || 0) + 1; x.missed = 0; x.missFit = 0; x.last = show.day; x.lastShow = show.id; x.lastHow = verdict || null;
      } else if (x.shows > 0) {
        x.missed = (x.missed || 0) + 1;
        x.missFit = (x.missFit || 0) + fitFor(state, show, p);
      }
    });
    /* the one from last time's list: met tonight, in the place of somebody named but never met, or an open place */
    if (T.listed) {
      L = namedList(state); place = -1;
      for (i = 0; i < L.length && place < 0; i++) if (!L[i].gone && L[i].shows === 0) place = i;
      e = newEntry(state, T.listed.personId);
      e.since = show.day; e.shows = 1; e.last = show.day; e.lastShow = show.id; e.lastHow = verdict || null; e.fromList = R.listed.showId || null; e.listRoom = T.listed.room || '';
      if (place >= 0) L.splice(place, 1, e); else L.push(e);
      R.listed = null;
    }
    /* who has stopped coming: one text each, once */
    liveNamed(state).forEach(function (x) {
      if (x.shows > 0 && (x.missed >= N.miss || (x.turned || 0) >= N.turned)) goodbye(state, show, x, goneWhy(state, x));
    });
    /* the notebook passed down the line tonight: one of the people on it comes next time */
    if (listTaken && !R.listed) {
      pid = spare(state);
      if (pid) R.listed = { personId: pid, showId: show.id, day: show.day, room: roomName(state, show) };
    }
    fill(state);
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* after a show (7.20)                                                 */
  /* ------------------------------------------------------------------ */

  function afterShow(state, show, outcome, verdict) {
    if (!show) SB.fail('Crowd.afterShow', 'no show');
    outcome = outcome || {};
    var r = rc(state), P = packOf(state), R = state.regulars, wk = week(state), out = [];
    var demand = outcome.demand || (show.night && show.night.demand) || (show.result && show.result.demand) || null;
    var heads = outcome.heads || 0, dh = demand && demand.heads ? demand.heads : heads, scale = dh > 0 ? Math.min(1, heads / dh) : 1;
    var regCame = demand && demand.byReason && typeof demand.byReason.REGULAR === 'number' ? demand.byReason.REGULAR * scale : 0;
    var v = verdict || (show.result && show.result.verdict) || 'HELD';
    var sheet = !!(show.door && show.door.sheet);   // the player works the door, so the sheet is there when it is asked for
    var won = 0, lost = 0;

    /* new regulars, spread over the cells of those who came */
    var rate = (C.REG_WIN[v] || 0) * (sheet ? C.REG_WIN.sheet : 1) *
               Math.max(0, 1 - (R.total || 0) / (C.REG_CAP * (P.scene.size || 2400)));
    var fresh = Math.max(0, heads - regCame) * rate;
    if (fresh > 0) {
      var zones = Object.keys(state.zones), byCell = {}, tot = 0, cellsArr = demand && demand.cells;
      if (cellsArr && cellsArr.length) {
        zones.forEach(function (zid, zi) {
          var t = zeros(), any = false;
          for (var g = 0; g < 3; g++) for (var s = 0; s < 12; s++) {
            var h = cellsArr[zi * 36 + g * 12 + s] || 0;
            if (h > 0) { t[g][s] = h; tot += h; any = true; }
          }
          if (any) byCell[zid] = t;
        });
      } else if (outcome.byGen) {
        var t0 = zeros(), z = show.zoneId || 'city', bandG0 = (show.bill && show.bill.slots || []).map(function (sl) { return state.bands[sl.bandId]; }).filter(Boolean);
        outcome.byGen.forEach(function (h, g) {
          bandG0.forEach(function (b) { t0[g][E.GENRE_INDEX[b.genre]] += h / bandG0.length; tot += h / bandG0.length; });
        });
        byCell[z] = t0;
      }
      if (tot > 0) {
        Object.keys(byCell).forEach(function (zid) {
          byCell[zid] = byCell[zid].map(function (row) { return row.map(function (h) { return fresh * h / tot; }); });
        });
        won = addRegulars(state, byCell, 'SHOW');
      }
    }
    if (sheet && won > 0 && state.player) state.player.mailingList = Math.round((state.player.mailingList || 0) + won);

    /* losses */
    var regFrac = (R.total || 0) > 0 ? U.clamp(regCame / R.total, 0, 1) : 0;
    if (v === 'THIN' || v === 'ROUGH') {
      var forgiven = R.lastBadWeek === null || R.lastBadWeek === undefined || wk - R.lastBadWeek > C.REG_LOSS.forgiveWeeks;
      if (!forgiven) lost += loseRegulars(state, C.REG_LOSS[v] * regFrac, null, 'BAD_NIGHT');
      R.lastBadWeek = wk;
    }
    if (outcome.incidents && outcome.incidents.length) {
      lost += loseRegulars(state, r.range(C.REG_LOSS.incident[0], C.REG_LOSS.incident[1]) * regFrac, null, 'INCIDENT');
    }
    var comfortMid = (P.money && P.money.comfort && P.money.comfort[1]) || 10;
    if (show.door && !show.door.donation && show.door.price > comfortMid * C.REG_LOSS.pricey.over) {
      R.priceyRun = (R.priceyRun || 0) + 1;
      if (R.priceyRun >= C.REG_LOSS.pricey.shows) lost += loseRegulars(state, C.REG_LOSS.pricey.loss, null, 'PRICEY');
    } else R.priceyRun = 0;

    /* the record of genres, focus, all-ages */
    var gs = [];
    ((show.bill && show.bill.slots) || []).forEach(function (sl) {
      var b = state.bands[sl.bandId];
      if (b) gs.push(b.genre);
    });
    if (state.player) {
      state.player.recentGenres = (state.player.recentGenres || []).concat([gs]).slice(-C.FOCUS.shows);
      state.player.focus = computeFocus(state);
    }
    if (show.door && show.door.ages === 'ALL' && (show.zoneId || 'city') === 'city') countAllAges(state, show.id, show.day);
    namedAfter(state, show, outcome, v);
    updateFaces(state);
    recount(state);
    out.push(rec(state, 'REGULARS', { won: Math.round(won), lost: Math.round(lost), total: Math.round(R.total) }, show.id));
    return out;
  }

  /* ------------------------------------------------------------------ */
  /* the weekly tick                                                     */
  /* ------------------------------------------------------------------ */

  function moveShare(pop, rate, weights) {
    var sw = U.sum(weights);
    if (sw <= 0) return;
    [0, 1, 2].forEach(function (g) {
      var gRate = g === 0 ? rate.kids : rate.other, moved = 0;
      pop[g] = pop[g].map(function (x) { var d = x * gRate; moved += d; return x - d; });
      pop[g] = pop[g].map(function (x, s) { return r2(x + moved * weights[s] / sw); });
    });
  }

  function turnover(table, arrive, newKids, kidShares) {
    var TO = C.TURNOVER, s, k2m, m2o, ms, os, midTotal = U.sum(table[1]);
    var midShares = table[1].map(function (x) { return midTotal > 0 ? x / midTotal : 1 / 12; });
    for (s = 0; s < 12; s++) {
      k2m = table[0][s] * TO.kidsToMiddle;
      m2o = table[1][s] * TO.middleToOld;
      ms = table[1][s] * TO.middleStop;
      os = table[2][s] * TO.oldStop;
      table[0][s] -= k2m;
      table[1][s] += k2m - m2o - ms;
      table[2][s] += m2o - os;
    }
    for (s = 0; s < 12; s++) {
      if (arrive) table[1][s] += midTotal * TO.middleArrive * midShares[s];
      if (newKids) table[0][s] += newKids * kidShares[s];
      table[0][s] = r2(Math.max(0, table[0][s])); table[1][s] = r2(Math.max(0, table[1][s])); table[2][s] = r2(Math.max(0, table[2][s]));
    }
  }

  function yearly(state, r, P) {
    var T = state.truth, from = today(state) + 7 - 364;
    T.allAgesDays = (T.allAgesDays || []).filter(function (x) { return x.day >= from; });
    var allAges = T.allAgesDays.length;
    var intakeMul = U.clamp(allAges / C.ALLAGES_REF, C.KID_INTAKE_CLAMP[0], C.KID_INTAKE_CLAMP[1]);
    var citySize = Math.max(1, P.scene.size);
    var heatW = GENRES.map(function (g) { return Math.exp(((T.heat && T.heat[g]) || 0)); });
    var hs = U.sum(heatW);
    Object.keys(state.zones).forEach(function (zid) {
      var z = state.zones[zid], kids = U.sum(z.pop[0]), zsize = 0;
      z.pop.forEach(function (row) { zsize += U.sum(row); });
      var kidShares = z.pop[0].map(function (x, s) { return 0.5 * (kids > 0 ? x / kids : 1 / 12) + 0.5 * heatW[s] / hs; });
      var newKids = P.scene.kidIntake * intakeMul * (zid === 'city' ? 1 : zsize / citySize);
      turnover(z.pop, true, newKids, kidShares);
    });
    Object.keys(state.regulars.by).forEach(function (zid) { turnover(state.regulars.by[zid], false, 0, null); });
    recount(state);
    state.town.kidsLine.push({ year: SB.time.year(today(state) + 7), kids: Math.round(U.sum(state.zones.city ? state.zones.city.pop[0] : [0])) });
  }

  function weekly(state) {
    if (!state.truth || !state.regulars) SB.fail('Crowd.weekly', 'state has no truth or regulars (WorldGen.build first)');
    var out = [], r = rc(state), P = packOf(state), R = state.regulars, wk = week(state), next = wk + 1, lost = 0;

    /* idle loss of regulars */
    var idle = weeksIdle(state);
    if (idle !== null && idle > C.REG_LOSS.idleAfterWeeks && R.total > 0) lost += loseRegulars(state, C.REG_LOSS.idlePerWeek, null, 'IDLE');

    /* other bookers' all-ages shows in town count toward the kids coming up */
    (state.otherShows || []).forEach(function (o) {
      if (o.ages === 'ALL' && o.zoneId === 'city' && (o.status === 'PLAYED' || o.day < next * 7) && o.status !== 'HELD') countAllAges(state, o.id, o.day);
    });

    /* weather for the coming week and FORECAST_DAYS past it.
     * SPEC?: weather is drawn FORECAST_DAYS ahead but Crowd only ticks weekly, so the truth and the forecast are
     * written for the whole coming week plus FORECAST_DAYS; Week.view decides how far ahead to show it. */
    var from = next * 7;
    if (SB.WorldGen && SB.WorldGen.weather) SB.WorldGen.weather(state, P, from, from + 7 + C.WEATHER.FORECAST_DAYS, r);
    var keep = from - 14;
    Object.keys(state.truth.weather).forEach(function (d) { if (Number(d) < keep) delete state.truth.weather[d]; });
    Object.keys(state.town.forecast).forEach(function (d) { if (Number(d) < keep) delete state.town.forecast[d]; });

    /* save quirks dissolve and form */
    var Q = state.truth.quirks || [];
    for (var i = 0; i < Q.length; i++) {
      if (Q[i].ends <= next && SB.WorldGen && SB.WorldGen.quirk) {
        Q[i] = SB.WorldGen.quirk(state, r, next, C.QUIRK_LIFE_WEEKS * C.QUIRK_COUNT * r.range(0.75, 1.25));
      }
    }

    /* each quarter, the cells drift toward what is hot */
    if (next % 13 === 0) {
      var w = GENRES.map(function (g) { return Math.max(0, (state.truth.heat && state.truth.heat[g]) || 0); });
      Object.keys(state.zones).forEach(function (zid) {
        moveShare(state.zones[zid].pop, { kids: C.GENRE_DRIFT.kids, other: C.GENRE_DRIFT.perQuarter }, w);
      });
    }

    /* each year the generations turn over */
    if (next % 52 === 0) yearly(state, r, P);

    /* monthly line of regulars */
    if (SB.time.billsDue(wk)) R.line = (R.line || []).concat([{ week: next, total: Math.round(R.total || 0) }]);
    updateFaces(state);
    if (lost >= 0.5) {
      out.push(rec(state, 'REGULARS', { won: 0, lost: Math.round(lost), total: Math.round(R.total) }));
    }
    return out;
  }

  return {
    cells: cells, regulars: regulars, addRegulars: addRegulars, loseRegulars: loseRegulars, load: load, loads: loads,
    showTier: showTier, bigger: bigger, near: near,
    focus: focus, afterShow: afterShow, weekly: weekly,
    /* round 3, B6: the four named regulars */
    named: named, known: known, tally: tally, namedOf: namedOf, cameTo: cameTo, doorLines: doorLines, cutOf: function (state, pid) { return cutOf(state, pid); }
  };
});
