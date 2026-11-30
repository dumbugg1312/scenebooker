/* Scene Booker — engine/show/ratings.js
 * SB.Ratings (design/spec/15-show-flow.md section 10): the six rating screens after the settle, built only from
 * show.result. Split out of feed.js so each file is one module.
 * For the guided first show build() also returns `calls`: the friend's calls, each named in a sentence (bigger moves B4;
 * SB.Tutorial.calls, the words in SB.Content.story.tutorial.calls). */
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
  /* move to config. CALL_SAME: a friend's call this close is said as no real difference: up to this many people, or under
   * this many dollars on sound */
  var CALL_SAME = { heads: 2, money: 5 };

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

  /* The gear (an id of C.GEAR) that would have helped a cause or a piece of luck, or null: not a loss, not a cause gear
   * touches, or the booker already has it. Only causes that exist in SB.Enums.CAUSE are mapped; weather is luck, not a cause.
   * Sound: only where the booker brings the sound (C.GEAR.ownKinds; SB.Gear.pa and soundAdd do nothing in a room with its own
   * PA), and in the order the gear helps most: the PA first, then the mics, then the monitor. What else gear sells is not a
   * cause: the cash box stops theft (a night's incident), the mattress is for houseguests, the printer is a cheaper print run. */
  var GEAR_OF_CAUSE = { SOUND: ['PA', 'MICS', 'MONITOR'] };
  var GEAR_OF_LUCK = { HEAT: 'FANS', RAIN: 'TENT' };
  function gearFor(state, show, cause, d, luckKey) {
    var id = null, room, list, i;
    if (!(d < 0) || !state || !C.GEAR) return null;
    if (luckKey) id = GEAR_OF_LUCK[luckKey] || null;
    else if (E.CAUSE[cause] && GEAR_OF_CAUSE[cause]) {
      room = show && show.roomId && state.rooms ? state.rooms[show.roomId] : null;
      if (!room || (C.GEAR.ownKinds || []).indexOf(room.kind) < 0) return null;
      list = GEAR_OF_CAUSE[cause];
      for (i = 0; i < list.length && !id; i++) if (C.GEAR[list[i]] && !(SB.Gear && SB.Gear.has(state, list[i]))) id = list[i];
    }
    if (!id || !C.GEAR[id] || (SB.Gear && SB.Gear.has(state, id))) return null;
    return id;
  }

  /* The clicker against the cash box (round 3). A player who pressed and ended far from the paid count did not keep a good
   * count, whatever the model's door leak says: such a night earns no praise for the count, and is left out of the rows. */
  var DOOR_GAP = { min: 3, ofPaid: .15 };
  function doorGapBig(res) {
    var c = res && res.clicker, paid = res ? num(res.paidHeads, num(res.paid, 0)) : 0;
    if (!c || !c.mine || typeof c.n !== 'number') return false;
    return Math.abs(c.n - paid) > Math.max(DOOR_GAP.min, DOOR_GAP.ofPaid * paid);
  }

  function rows(res, state, show) {
    var price = num(res.door && res.door.price, 0), lessons = (res.irl && res.irl.lessons) || EMPTY, whatIf = {}, out = [];
    ((res.irl && res.irl.whatIf) || EMPTY).forEach(function (w) { whatIf[w.cause] = w; });
    (res.causes || EMPTY).forEach(function (c) {
      var d, n, step, key, w, slots;
      if (!c || !E.CAUSE[c.cause]) return;
      d = num(c.d, 0); if (Math.abs(d) < MIN_ROW) return;
      if (c.cause === 'DOOR_COUNT' && d > 0 && doorGapBig(res)) return;     // the clicker was far off the cash box: no praise for the count
      n = Math.round(Math.abs(d)); step = stepOf(c.cause); key = 'cause:' + c.cause; w = whatIf[c.cause] || null;
      slots = { n: n, money: w && w.money !== null ? w.money : null, gen: null };
      out.push({ cause: c.cause, step: step, part: PART_OF[step] || 'DOOR', hidden: !!c.hidden, d: Math.round(d * 10) / 10, heads: d > 0 ? n : -n,
                 kind: NOT_HEADS[c.cause] ? 'bands' : 'heads',
                 dollars: price > 0 && !NOT_HEADS[c.cause] ? Math.round(d * price) : null, notHeads: !!NOT_HEADS[c.cause],
                 labelKey: 'ratings.cause.' + c.cause, lesson: lessons.indexOf(key) >= 0 ? key : null,
                 line: textOf('irl.cause.' + c.cause + '.line'),
                 gear: c.hidden ? null : gearFor(state, show, c.cause, d, null),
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

  function money0(state) { var m = (state && state.money) || {}; return { fund: Math.round(num(m.fund, 0)), bank: Math.round(num(m.bank, 0)) }; }
  /* What the show did to the booker's cash, in the receipt's own figure ("You made $X": SB.Night.receipt), not the difference of
   * two snapshots (that one also counts the costs that left the cash before the night and the other things that moved it).
   * to: what the booker has now (the show fund and the bank, as the screens that name them say); from: before the show's money;
   * other: whatever else moved the cash since the show's day (pay, a bill), kept apart so it never reads as the show's. */
  function cashBar(state, show, res, showId, pair) {
    var rc = null, made, pots, to, other = 0, led, i;
    if (!state || !state.money) return null;
    try { rc = SB.Night && SB.Night.receipt ? SB.Night.receipt(state, showId) : null; } catch (e) { rc = null; }
    made = rc && typeof rc.made === 'number' ? rc.made : num(res.playerNet, null);
    if (made === null) return null;
    pots = money0(state); to = pots.fund + pots.bank;
    led = state.money.ledger || EMPTY;
    for (i = 0; i < led.length; i++) {
      if (led[i] && typeof led[i].day === 'number' && show && led[i].day >= show.day && led[i].showId !== showId && led[i].cat !== 'MOVE') other += num(led[i].amount, 0);
    }
    other = Math.round(other); made = Math.round(made);
    return { k: 'cash', labelKey: 'ratings.you.cash', from: to - made - other, to: to, made: made, other: other, bank: pots.bank, fund: pots.fund };
  }
  /* the named regulars, from the same list the folder shows (SB.Crowd.tally), not the crowd's head count */
  function regularsBar(state, showId) {
    var T, names;
    if (!state || !state.regulars || !Array.isArray(state.regulars.named) || !SB.Crowd || typeof SB.Crowd.tally !== 'function') return null;
    T = SB.Crowd.tally(state, showId);
    names = function (ids) { return ids.map(function (id) { var p = state.people && state.people[id]; return (p && (p.first || p.nick)) || ''; }).filter(Boolean); };
    return { k: 'regulars', labelKey: 'ratings.you.regulars', from: T.before, to: T.after, named: true, came: names(T.came), left: names(T.left),
             of: (C.REGULARS_NAMED && C.REGULARS_NAMED.n) || 4 };
  }

  /* round 4 (G28): the cause of a bar's move, from what the night logged (result.deltas.why, built in night.js), or null when it was not recorded.
   * bar.whyKey is one of WHY_KEYS, bar.whyD the size of that cause (signed, in the bar's own units), both null when the cause cannot be known.
   *   stress   any key of SB.Enums.STRESS (OVERTIME, RAN_SHOW, AFTER_SHIFT, DUD, GREAT_NIGHT, INCIDENT, COVERED, HOUSEGUEST, ...): the
   *            cause that moved it most, the way it went (the words are SB.Content.strings stress.cause.<KEY>)
   *   name     SMALL_SHOW (fell, and the crowd was under the usual), GOOD_SHOW (rose, and the crowd was at or over the usual),
   *            CLEAN_NIGHT (rose for a night with nothing wrong), DECAY (the idle drift)
   *   word     HOSTED_WELL, HOSTED_BADLY (how the touring bands were looked after), DECAY
   * Every other bar (regulars, followers, vibe, cash) has none. */
  var WHY_KEYS = { name: ['SMALL_SHOW', 'GOOD_SHOW', 'CLEAN_NIGHT', 'DECAY'], word: ['HOSTED_WELL', 'HOSTED_BADLY', 'DECAY'], stress: Object.keys(E.STRESS || {}) };
  var CROWD_UNDER = { WELL_UNDER: true, UNDER: true };
  function whyKeyOf(bar, kind, e, res) {
    var up = e.d > 0;
    if (kind === 'stress') return E.STRESS && E.STRESS[e.k] ? e.k : null;
    if (kind === 'name') {
      if (e.k === 'BEAT') { if (up) return CROWD_UNDER[res.vsPar] ? null : 'GOOD_SHOW'; return CROWD_UNDER[res.vsPar] ? 'SMALL_SHOW' : null; }
      if (e.k === 'CLEAN' && up) return 'CLEAN_NIGHT';
      if (e.k === 'IDLE') return 'DECAY';
      return null;
    }
    if (kind === 'word') { if (e.k === 'HOSTED') return up ? 'HOSTED_WELL' : 'HOSTED_BADLY'; return null; }
    return null;
  }
  function withWhy(bar, res) {
    var why = res.deltas && res.deltas.why, list = why && Array.isArray(why[bar.k]) ? why[bar.k] : null, dir = bar.to - bar.from, i, e, key;
    bar.whyKey = null; bar.whyD = null;
    if (!list || !dir || (bar.k !== 'stress' && bar.k !== 'name' && bar.k !== 'word')) return bar;
    for (i = 0; i < list.length; i++) {      // biggest first: the first one that moved the bar the way it went and has a name
      e = list[i];
      if (!e || (e.d > 0) !== (dir > 0)) continue;
      key = whyKeyOf(bar, bar.k, e, res);
      if (key) { bar.whyKey = key; bar.whyD = e.d; return bar; }
      return bar;                              // the biggest cause has no name: say nothing rather than name a smaller one
    }
    return bar;
  }

  function you(res, state, show, showId) {
    var Y = res.deltas && res.deltas.you, bars = [], keys = ['name', 'word', 'regulars', 'followers', 'vibe', 'stress', 'cash'], rb, cb;
    if (Y) keys.forEach(function (k) { if (Y[k]) bars.push({ k: k, labelKey: 'ratings.you.' + k, from: pair(Y[k])[0], to: pair(Y[k])[1] }); });
    else {
      if (res.name) bars.push({ k: 'name', labelKey: 'ratings.you.name', from: num(res.name.from, 0), to: num(res.name.to, 0) });
      if (res.word) bars.push({ k: 'word', labelKey: 'ratings.you.word', from: num(res.word.from, 0), to: num(res.word.to, 0) });
      if (res.regulars) bars.push({ k: 'regulars', labelKey: 'ratings.you.regulars', from: 0, to: num(res.regulars.won, 0) - num(res.regulars.lost, 0), net: true });
      if (res.followers) bars.push({ k: 'followers', labelKey: 'ratings.you.followers', from: num(res.followers.from, 0), to: num(res.followers.to, 0) });
    }
    rb = regularsBar(state, showId);
    if (rb) bars = bars.filter(function (b) { return b.k !== 'regulars'; }).concat([rb]);
    if (Y && Y.cash) {
      cb = cashBar(state, show, res, showId, Y.cash);
      if (cb) bars = bars.map(function (b) { return b.k === 'cash' ? cb : b; });
    }
    bars = bars.map(function (b) { return withWhy(b, res); });
    /* keep the order the screen reads in */
    bars.sort(function (a, b) { return keys.indexOf(a.k) - keys.indexOf(b.k); });
    return { id: 'YOU', titleKey: 'ratings.YOU.title', bars: bars, measured: !!Y };
  }

  /* The friend's calls on the guided first show, each in one line for the first rating screen (bigger moves B4).
   * -> [{ k: 'CLOSER' | 'OPENER' | 'SOUND', took: 'SAID' | 'OTHER' | 'NEITHER', off, n, text }], at most three; [] for any
   * other show, a show not played yet, and a save from before the calls.
   *   took  what the player did: what the friend said, the other option, or neither
   *   off   true when the friend's opinion was the slightly weaker option (one call a game at most)
   *   n     how far apart the two options were: people for who closes and who opens, dollars for sound
   *   text  the sentence (SB.Content.story.tutorial.calls.<k>.<case>); '' with the words off
   * The numbers are the ones the friend's opinion was weighed with (SB.Tutorial: the middle of the crowd guess with either
   * band, what the booker keeps with either sound), so the sentence says a true number. Reads only. */
  function quoteName(n) { return /^[a-z]/.test(n || '') ? '\u201c' + n + '\u201d' : (n || ''); }
  function friendCalls(state, showId) {
    var T = SB.Tutorial, tut = state && state.story && state.story.tutorial, list, friend = '', guided = null, out = [];
    if (!tut || !tut.calls || tut.showId !== showId || !T || typeof T.calls !== 'function') return out;
    try { guided = T.showOf ? T.showOf(state) : null; list = T.calls(state) || EMPTY; } catch (e) { return out; }
    if (!guided || guided.id !== showId) return out;
    try { friend = (SB.Chapters && SB.Chapters.slots ? SB.Chapters.slots(state).outgoing : '') || ''; } catch (e2) { friend = ''; }
    list.forEach(function (c) {
      var n, same, kase, person, pa, key;
      if (!c || !c.took || c.off === null || c.off === undefined || out.length >= 3) return;   // not played yet: nothing to name
      n = Math.round(num(c.gap, 0));
      same = c.k === 'SOUND' ? n < CALL_SAME.money : n <= CALL_SAME.heads;
      if (c.took === 'NEITHER') kase = 'NEITHER';
      else kase = (c.took === 'SAID' ? 'SAID_' : 'OTHER_') + (same ? 'SAME' : ((c.took === 'SAID') === !c.off ? 'GOOD' : 'OFF'));
      key = kase;
      if (c.k === 'SOUND') {
        pa = c.says.id === 'HOUSE_PA'; person = pa ? c.other.name : c.says.name;
        key = (pa ? 'PA_' : 'PERSON_') + kase;
      }
      out.push({ k: c.k, took: c.took, off: !!c.off, n: n,
                 text: textOf('story.tutorial.calls.' + c.k + '.' + key, { friend: friend, pick: quoteName(c.says.name), other: quoteName(c.other.name), n: n, person: person || '' }) });
    });
    return out;
  }

  /* build(state, showId) -> { showId, screens: [NIGHT, BOOKED, RIGHT, WORK, BANDS, YOU], calls }. Reads show.result only
   * (and band names). Changes nothing. A show that has not been played has no screens. calls: the friend's calls on the
   * guided first show (friendCalls), [] for every other show. */
  function build(state, showId) {
    var show = state && state.shows && state.shows[showId], res = show && show.result, all, right, work, lessons, unk;
    if (!res) return { showId: showId, screens: [], calls: [] };
    all = rows(res, state, show);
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
        luck: (res.luck || EMPTY).filter(function (l) { return num(l.d, 0) < 0; }).map(function (l) { return { k: l.k, d: l.d, text: l.text || '', gear: gearFor(state, show, null, num(l.d, 0), l.k) }; }) },
      bands(state, res),
      you(res, state, show, showId)
    ], calls: friendCalls(state, showId) };
  }

  return { build: build, PARTS: PARTS, PART_OF: PART_OF, WHY_KEYS: WHY_KEYS, doorGapBig: doorGapBig, CALL_SAME: CALL_SAME };
});
