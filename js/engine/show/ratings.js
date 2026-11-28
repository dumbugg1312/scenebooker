/* Scene Booker — engine/show/ratings.js
 * SB.Ratings (design/spec/15-show-flow.md section 10): the six rating screens after the settle, built only from
 * show.result. Split out of feed.js so each file is one module. */
SB.module('Ratings', function (SB) {
  'use strict';
  var C = SB.Config, E = SB.Enums, EMPTY = [];
  var MARKS = (C.RATINGS && C.RATINGS.marks) || 5;
  /* the five parts of HOW YOU BOOKED IT, and the booking steps (SB.Content.irl.steps) each one is made of */
  var PARTS = ['BILL', 'WORD', 'ROOM', 'DOOR', 'MONEY'];
  var PART_OF = { BILL: 'BILL', ANNOUNCE: 'WORD', ROOM: 'ROOM', DATE: 'ROOM', NIGHT: 'DOOR', CREW: 'DOOR', DEAL: 'MONEY', SETTLE: 'MONEY' };
  var MARK_SCALE = { min: 3, ofPar: .15 };    // heads that move a mark by two: the larger of 3 and 15% of the usual crowd
  var MIN_ROW = 1;                            // a cause worth less than one person is not a row
  var NOT_HEADS = { HOSPITALITY: true, PAY: true };

  function num(v, d) { return (typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity) ? v : d; }
  function pair(x, a, b) { return Array.isArray(x) && x.length >= 2 ? [num(x[0], 0), num(x[1], 0)] : [num(a, 0), num(b, num(a, 0))]; }
  function stepOf(cause) { return SB.IRL && SB.IRL.step ? SB.IRL.step('cause:' + cause) : 'NIGHT'; }
  function textOf(p, slots) { return SB.text.off || !SB.text.has(p) ? '' : SB.text.line(p, slots || {}, null); }

  function night(res) {
    var acc = res.accounts || null, door = res.door || {};
    return { id: 'NIGHT', titleKey: 'ratings.NIGHT.title',
             heads: num(res.heads, 0), usual: res.par ? num(res.par.heads, 0) : 0, vsPar: res.vsPar || 'ABOUT',
             guess: res.call ? { lo: num(res.call.lo, 0), hi: num(res.call.hi, 0), mid: num(res.call.mid, 0), inside: !!res.call.inside } : null,
             turnedAway: num(res.turnedAway, 0), verdict: res.verdict || 'HELD', verdictLine: res.verdictLine || '',
             money: { door: num(door.gross, 0), price: num(door.price, 0), playerNet: num(res.playerNet, 0), short: !!res.short,
                      left: acc ? num(acc.left, 0) : null } };
  }

  function rows(res) {
    var price = num(res.door && res.door.price, 0), lessons = (res.irl && res.irl.lessons) || EMPTY, whatIf = {}, out = [];
    ((res.irl && res.irl.whatIf) || EMPTY).forEach(function (w) { whatIf[w.cause] = w; });
    (res.causes || EMPTY).forEach(function (c) {
      var d, n, step, key, w, slots;
      if (!c || !E.CAUSE[c.cause]) return;
      d = num(c.d, 0); if (Math.abs(d) < MIN_ROW) return;
      n = Math.round(Math.abs(d)); step = stepOf(c.cause); key = 'cause:' + c.cause; w = whatIf[c.cause] || null;
      slots = { n: n, money: w && w.money !== null ? w.money : null, gen: null };
      out.push({ cause: c.cause, step: step, part: PART_OF[step] || 'DOOR', hidden: !!c.hidden, d: Math.round(d * 10) / 10, heads: d > 0 ? n : -n,
                 kind: NOT_HEADS[c.cause] ? 'bands' : 'heads',
                 dollars: price > 0 && !NOT_HEADS[c.cause] ? Math.round(d * price) : null, notHeads: !!NOT_HEADS[c.cause],
                 labelKey: 'ratings.cause.' + c.cause, lesson: lessons.indexOf(key) >= 0 ? key : null,
                 line: textOf('irl.cause.' + c.cause + '.line'),
                 whatIf: d < 0 && !c.hidden ? textOf('irl.cause.' + c.cause + '.whatIf', slots) : '',
                 unknown: d < 0 && c.hidden ? textOf('irl.cause.' + c.cause + '.unknown', { n: n }) : '' });
    });
    out.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    return out;
  }

  function marks(res, all) {
    var par = res.par ? num(res.par.heads, 0) : num(res.heads, 0), scale = Math.max(MARK_SCALE.min, MARK_SCALE.ofPar * par), sums = {}, cnt = {}, extra = {}, out;
    PARTS.forEach(function (p) { sums[p] = 0; cnt[p] = 0; extra[p] = 0; });
    all.forEach(function (r) { if (r.hidden) return; sums[r.part] += r.d; cnt[r.part] += 1; });   // luck and what couldn't be known stay out
    if (res.short) { extra.MONEY -= 1; cnt.MONEY += 1; }
    if (res.irl && typeof res.irl.settle === 'string') { extra.MONEY -= 1; cnt.MONEY += 1; }
    out = PARTS.map(function (p) {
      var m = Math.round(3 + 2 * sums[p] / scale + extra[p]), mine = all.filter(function (r) { return r.part === p && !r.hidden; }),
          headsRows = mine.filter(function (r) { return r.kind === 'heads'; }), bandRows = mine.filter(function (r) { return r.kind === 'bands'; });
      m = Math.max(1, Math.min(MARKS, Math.round(m * MARKS / 5)));
      /* moved: each cause that moved this part, in its own terms. PAY and HOSPITALITY are about how the bands were
       * treated (kind 'bands', dir only), the rest about people (kind 'heads', how many). kind: the part's own terms. */
      return { part: p, labelKey: 'ratings.part.' + p, mark: m, of: MARKS, heads: Math.round(headsRows.reduce(function (t, r) { return t + r.d; }, 0)), measured: cnt[p] > 0,
               causes: mine.map(function (r) { return r.cause; }),
               kind: headsRows.length || !bandRows.length ? 'heads' : 'bands',
               moved: mine.map(function (r) {
                 return { cause: r.cause, kind: r.kind, dir: r.d > 0 ? 1 : -1, heads: r.kind === 'heads' ? r.heads : null, labelKey: r.labelKey, line: r.line };
               }),
               short: p === 'MONEY' && !!res.short, settle: p === 'MONEY' && !!(res.irl && typeof res.irl.settle === 'string') };
    });
    return out;
  }

  function bands(state, res) {
    var D = res.deltas, hs = res.hostScores || {}, list;
    function nameOf(id) { var b = state.bands && state.bands[id]; return b ? b.name : ''; }
    if (D && Array.isArray(D.bands)) {
      list = D.bands.map(function (x) {
        return { bandId: x.bandId, name: nameOf(x.bandId), pull: pair(x.pull), trust: pair(x.trust), why: Array.isArray(x.why) ? x.why.slice() : (x.why ? [x.why] : []),
                 rub: x.rub === undefined ? null : x.rub, host: hs[x.bandId] === undefined ? null : hs[x.bandId] };
      });
    } else {
      list = Object.keys(hs).map(function (id) {
        var b = state.bands && state.bands[id];
        return { bandId: id, name: nameOf(id), pull: null, trust: b && typeof b.trust === 'number' ? [b.trust, b.trust] : null, why: [], rub: null, host: hs[id] };
      });
    }
    return { id: 'BANDS', titleKey: 'ratings.BANDS.title', bands: list, room: D && D.room ? { rel: pair(D.room.rel) } : null, measured: !!D };
  }

  function you(res) {
    var Y = res.deltas && res.deltas.you, bars = [], keys = ['name', 'word', 'regulars', 'followers', 'vibe', 'stress', 'cash'];
    if (Y) keys.forEach(function (k) { if (Y[k]) bars.push({ k: k, labelKey: 'ratings.you.' + k, from: pair(Y[k])[0], to: pair(Y[k])[1] }); });
    else {
      if (res.name) bars.push({ k: 'name', labelKey: 'ratings.you.name', from: num(res.name.from, 0), to: num(res.name.to, 0) });
      if (res.word) bars.push({ k: 'word', labelKey: 'ratings.you.word', from: num(res.word.from, 0), to: num(res.word.to, 0) });
      if (res.regulars) bars.push({ k: 'regulars', labelKey: 'ratings.you.regulars', from: 0, to: num(res.regulars.won, 0) - num(res.regulars.lost, 0), net: true });
      if (res.followers) bars.push({ k: 'followers', labelKey: 'ratings.you.followers', from: num(res.followers.from, 0), to: num(res.followers.to, 0) });
    }
    return { id: 'YOU', titleKey: 'ratings.YOU.title', bars: bars, measured: !!Y };
  }

  /* build(state, showId) -> { showId, screens: [NIGHT, BOOKED, RIGHT, WORK, BANDS, YOU] }. Reads show.result only (and
   * band names). Changes nothing. A show that has not been played has no screens. */
  function build(state, showId) {
    var show = state && state.shows && state.shows[showId], res = show && show.result, all, right, work, lessons, unk;
    if (!res) return { showId: showId, screens: [] };
    all = rows(res);
    right = all.filter(function (r) { return r.d > 0; });
    work = all.filter(function (r) { return r.d < 0 && !r.hidden; });
    unk = res.irl && res.irl.unknown ? { cause: res.irl.unknown.cause, n: num(res.irl.unknown.n, 0), text: textOf('irl.cause.' + res.irl.unknown.cause + '.unknown', { n: num(res.irl.unknown.n, 0) }) } : null;
    lessons = ((res.irl && res.irl.lessons) || EMPTY).concat(res.irl && typeof res.irl.settle === 'string' ? [res.irl.settle] : []).map(function (k) {
      var at = k.indexOf(':'), kind = k.slice(0, at), name = k.slice(at + 1), t = kind === 'cause' ? textOf('irl.cause.' + name + '.line') : (kind === 'settle' ? textOf('irl.settle.' + name + '.line') : textOf('jobs.' + name + '.why'));
      return { key: k, step: SB.IRL && SB.IRL.step ? SB.IRL.step(k) : null, text: t, filed: SB.IRL && SB.IRL.isFiled ? SB.IRL.isFiled(state, k) : false };
    });
    return { showId: showId, screens: [
      night(res),
      { id: 'BOOKED', titleKey: 'ratings.BOOKED.title', marks: marks(res, all), of: MARKS },
      { id: 'RIGHT', titleKey: 'ratings.RIGHT.title', rows: right, luck: (res.luck || EMPTY).filter(function (l) { return num(l.d, 0) > 0; }).map(function (l) { return { k: l.k, d: l.d, text: l.text || '' }; }) },
      { id: 'WORK', titleKey: 'ratings.WORK.title', rows: work, unknown: unk, lessons: lessons,
        luck: (res.luck || EMPTY).filter(function (l) { return num(l.d, 0) < 0; }).map(function (l) { return { k: l.k, d: l.d, text: l.text || '' }; }) },
      bands(state, res),
      you(res)
    ] };
  }

  return { build: build, PARTS: PARTS, PART_OF: PART_OF };
});
