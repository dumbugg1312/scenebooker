/* Scene Booker — engine/show/feed.js
 * SB.Feed and SB.Ratings (design/spec/15-show-flow.md sections 10 and 11). Owner: lane D2.
 *
 * SB.Feed: what people post. A post is
 *   { id, n, showId|null, day, kind: 'SHOW'|'BAND'|'TOWN'|'OLDHEAD'|'OUTOFTOWN', handle, voice, byId|null, body, likes,
 *     cause|null, dir (1, -1 or 0), lessonKey|null, filed (day or null), reposted (day or null) }
 * kept in state.feed.posts, oldest first, capped at C.FEED.cap (the oldest unfiled post goes first).
 *   afterShow   5 to 8 posts from the people who were there, from that night's comments, causes and lessons.
 *   daily       the morning after a show, 3 to 6 more (stories, complaints, an old head, somebody from out of town);
 *               and now and then a post about the town with no show behind it.
 *   file        files the lesson a post carries (SB.IRL.file). repost spends a quarter hour for followers, a little name,
 *               and reach for the next announced show (show.promo.hype).
 * The bodies are in SB.Content.feed. Streams: 'feed' (how many, who, which kind), E.STREAM.TEXT (the words).
 *
 * SB.Ratings.build(state, showId) -> { screens: [...] }: the six rating screens of section 10, from show.result only
 * (and result.deltas when the night recorded them).
 *
 * State: state.feed = { posts: [], n: 0, readN: 0, shows: { showId: { day, morning } }, reposts: { day: count }, townDay }
 * made lazily by ensure(); every field is read with a default, so old saves load.
 */
SB.module('Feed', function (SB) {
  'use strict';
  var C = SB.Config, E = SB.Enums, EMPTY = [];
  var STREAM = 'feed';
  var KIND = ['SHOW', 'BAND', 'TOWN', 'OLDHEAD', 'OUTOFTOWN'];
  var F = C.FEED || { afterShow: [5, 8], morning: [3, 6], townPerWeek: 2, cap: 200, repostHours: .25, maxPerDay: 4,
                      repost: { followers: 3, name: .1, hype: .02, hypeMax: .10 } };
  var NOT_HEADS = { HOSPITALITY: true, PAY: true };

  function num(v, d) { return (typeof v === 'number' && v === v && v !== Infinity && v !== -Infinity) ? v : d; }
  function has(mod, fn) { return !!(SB[mod] && typeof SB[mod][fn] === 'function'); }
  function today(state) { return state.clock && typeof state.clock.day === 'number' ? state.clock.day : 0; }
  function rng(state) { return SB.rng.stream(state, STREAM); }
  function textRng(state) { return SB.rng.stream(state, E.STREAM.TEXT); }
  function no(code, why) { return SB.util.no(code, why || ''); }

  /* ---------------- state ---------------- */

  function ensure(state) {
    var f = state.feed;
    if (!f || typeof f !== 'object') f = state.feed = {};
    if (!Array.isArray(f.posts)) f.posts = [];
    f.n = num(f.n, 0);
    f.readN = num(f.readN, 0);
    if (!f.shows || typeof f.shows !== 'object') f.shows = {};
    if (!f.reposts || typeof f.reposts !== 'object') f.reposts = {};
    f.townDay = num(f.townDay, -1);
    return f;
  }

  /* ---------------- words ---------------- */

  function cityName(state) {
    var e = null, z;
    try { e = SB.Cities && SB.Cities.entry ? SB.Cities.entry(state.citySlug) : null; } catch (err) { e = null; }
    if (e && e.name) return e.name;
    z = state.zones && state.zones.city;
    return (z && z.name) || 'town';
  }
  function slotsFor(state, show) {
    var res = show && show.result, slots = (show && show.bill && show.bill.slots) || EMPTY, room = show && show.roomId && state.rooms ? state.rooms[show.roomId] : null,
        band = null, i, b;
    for (i = slots.length - 1; i >= 0 && !band; i--) { b = state.bands && state.bands[slots[i].bandId]; if (b && slots[i].role === 'TOURING') band = b; }
    for (i = slots.length - 1; i >= 0 && !band; i--) { b = state.bands && state.bands[slots[i].bandId]; if (b) band = b; }
    return { band: band ? band.name : 'the band', room: room ? room.name : 'the show', town: cityName(state), n: res ? num(res.heads, 0) : 0,
             dow: show && typeof show.day === 'number' ? SB.time.fmt(show.day, 'dow').toLowerCase() : 'night',
             price: res && res.door && num(res.door.price, 0) > 0 ? '$' + num(res.door.price, 0) : (show && show.door && num(show.door.price, 0) > 0 ? '$' + num(show.door.price, 0) : 'the price'),
             full: fullNight(res, room), ctx: ctxMap(res), fed: fedBands(show) };
  }
  /* the room was full that night: people turned away, or 90 percent of what it holds or more */
  function fullNight(res, room) {
    if (!res) return false;
    if (num(res.turnedAway, 0) > 0) return true;
    return !!room && num(room.cap, 0) > 0 && num(res.heads, 0) >= 0.9 * num(room.cap, 0);
  }
  function ctxMap(res) {
    var m = {};
    ((res && res.causes) || EMPTY).forEach(function (x) { if (x && x.cause && m[x.cause] === undefined) m[x.cause] = x.ctx || ''; });
    return m;
  }
  /* the show fed the bands: the food job was done (the state SB.Feedback reads for "fed and thanked") */
  /* prep.food is null until the FOOD job is done, then the day it was done (a number, 0 included); nothing else counts (G35) */
  function fedBands(show) { var f = show && show.prep ? show.prep.food : null; return f === true || (typeof f === 'number' && f === f); }
  /* the slots of a named regular's post: the show's, with {name} */
  function regSlots(state, slots, personId) {
    var p = state.people && state.people[personId], o = {}, k;
    for (k in slots) if (Object.prototype.hasOwnProperty.call(slots, k)) o[k] = slots[k];
    o.name = (p && (p.first || p.nick)) || 'somebody';
    return o;
  }
  function path(p) { return 'feed.' + p; }
  function usable(p) { return !SB.text.off && SB.text.has(path(p)); }
  function say(state, p, slots) { return usable(p) ? SB.text.line(path(p), slots, textRng(state)) : ''; }

  /* ---------------- handles: made up, lowercase, stable per person ---------------- */

  function slug(s) { return String(s || '').toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]+/g, ''); }
  function handleParts() { var H = SB.Content.feed && SB.Content.feed.handle; return H && H.a && H.a.length && H.b && H.b.length ? H : { a: ['scene'], b: ['kid'] }; }
  function handleFromNumber(h) {
    var H = handleParts(), a = H.a[h % H.a.length], b = H.b[Math.floor(h / H.a.length) % H.b.length], s = Math.floor(h / (H.a.length * H.b.length)) % 4;
    return s === 0 ? a + b : (s === 1 ? a + '_' + b : (s === 2 ? 'x' + a + b + 'x' : a + b + (10 + (h % 89))));
  }
  /* a named regular's handle (round 3, B6): made from their first name with a handle part or a number, by a hash of the
   * seed and the person, so it is the same every time. SB.Crowd keeps it on the regular's entry. */
  function personHandle(state, personId) {
    var p = state.people && state.people[personId], first = slug(p && (p.first || p.nick)), H = handleParts(), h = SB.rng.hash(String(state.seed) + ':regular:' + personId), k = h % 3;
    if (!first) return handleFromNumber(h);
    if (k === 0) return first + '_' + H.b[Math.floor(h / 3) % H.b.length];
    if (k === 1) return H.a[Math.floor(h / 3) % H.a.length] + first;
    return first + (10 + Math.floor(h / 3) % 89);
  }
  function regularOf(state, byId) { return byId && SB.Crowd && typeof SB.Crowd.namedOf === 'function' ? SB.Crowd.namedOf(state, byId) : null; }
  function handleOf(state, byId, r) {
    var b = byId && state.bands ? state.bands[byId] : null, s, reg = !b && regularOf(state, byId);
    if (reg && reg.handle) return reg.handle;
    if (b && b.name) { s = slug(b.name); if (s) return s + (b.local ? '' : 'band'); }
    if (byId) return handleFromNumber(SB.rng.hash(String(state.seed) + ':feed:' + byId));
    return handleFromNumber(r.int(0, 1e6));
  }

  /* ---------------- adding posts ---------------- */

  function add(state, p) {
    var f = ensure(state), i, drop;
    f.n += 1;
    p.n = f.n; p.id = 'fp' + f.n;
    f.posts.push(p);
    while (f.posts.length > Math.max(1, num(F.cap, 200))) {
      drop = -1;
      for (i = 0; i < f.posts.length && drop < 0; i++) if (f.posts[i].filed === null || f.posts[i].filed === undefined) drop = i;
      f.posts.splice(drop < 0 ? 0 : drop, 1);
    }
    return p;
  }
  function post(state, r, o) {
    var p = { id: '', n: 0, showId: o.showId || null, day: o.day, kind: KIND.indexOf(o.kind) >= 0 ? o.kind : 'SHOW', handle: o.handle || handleOf(state, o.byId || null, r),
              voice: o.voice || 'POSTS', byId: o.byId || null, body: o.body || '', likes: Math.max(0, Math.round(num(o.likes, 0))),
              cause: o.cause || null, dir: o.dir || 0, lessonKey: o.lessonKey || null, filed: null, reposted: null };
    if (o.regular) p.regular = true;                     // a named regular wrote it (SB.Crowd.named); old posts have no field
    if (!p.body && !SB.text.off) return null;            // nothing to say: no post
    if (p.body && p.showId && ensure(state).posts.some(function (x) { return x.showId === p.showId && x.body === p.body; })) return null;   // said already
    return add(state, p);
  }
  function likesFor(state, show, r, kind) {
    var heads = show && show.result ? num(show.result.heads, 0) : 0, fol = num(state.player && state.player.followers, 0);
    return r.int(1, 8) + Math.round(heads * r.range(0.05, 0.35)) + (kind === 'BAND' ? r.int(5, 25) : 0) + Math.round(Math.sqrt(fol) * r.range(0, 0.4));
  }
  /* the list a cause's post is picked from, so its facts are true of the night: a too-big room and a too-packed one
   * share ROOM_FIT but never a line; a flyer that left out the door time speaks about the door time */
  function causeKey(cause, d, slots) {
    var c = slots && slots.ctx ? String(slots.ctx[cause] || '') : '';
    if (cause === 'HOSPITALITY' && slots && typeof slots.fed === 'boolean') {
      /* food is only in the lines of a night the show really fed the bands (G35); the no-food lines only on one it did not */
      if (d === 'UP' && slots.fed && usable('cause.HOSPITALITY.UP_FED')) return 'UP_FED';
      if (d === 'DOWN' && !slots.fed && usable('cause.HOSPITALITY.DOWN_NOFOOD')) return 'DOWN_NOFOOD';
      return d;
    }
    if (d !== 'DOWN') return d;
    if (cause === 'ROOM_FIT' && slots && slots.full) return 'DOWN_FULL';
    if (cause === 'FLYER_INFO' && /^(doors|venue|ages|price)$/.test(c) && usable('cause.FLYER_INFO.DOWN_' + c.toUpperCase())) return 'DOWN_' + c.toUpperCase();
    return d;
  }
  function causeLine(state, cause, dir, slots) {
    var d = causeKey(cause, dir > 0 ? 'UP' : 'DOWN', slots);
    if (usable('cause.' + cause + '.' + d)) return say(state, 'cause.' + cause + '.' + d, slots);
    if (d === 'DOWN_FULL') return say(state, 'any.DOWN', slots);   // never fall back to the too-big lines on a packed night
    return usable('cause.' + cause + '.DOWN') && d !== 'UP' ? say(state, 'cause.' + cause + '.DOWN', slots) : say(state, 'any.' + (d === 'UP' ? 'UP' : 'DOWN'), slots);
  }
  function lessonBody(state, key, dirs, slots) {
    var at = key.indexOf(':'), kind = key.slice(0, at), name = key.slice(at + 1);
    if (kind === 'cause') return causeLine(state, name, dirs[name] || -1, slots);
    if (kind === 'settle') return say(state, 'settle.ANY', slots);
    return say(state, 'job.ANY', slots);
  }
  /* who says it: a band voice speaks as a band on the bill of that kind */
  function speaker(state, show, voice) {
    var slots = (show && show.bill && show.bill.slots) || EMPTY, i, b;
    if (voice !== 'TOURING' && voice !== 'LOCAL_BAND') return { voice: voice, byId: null, kind: 'SHOW' };
    for (i = 0; i < slots.length; i++) {
      b = state.bands && state.bands[slots[i].bandId];
      if (b && (slots[i].role === 'TOURING') === (voice === 'TOURING')) return { voice: voice, byId: b.id, kind: 'BAND' };
    }
    return { voice: 'POSTS', byId: null, kind: 'SHOW' };
  }
  function voiceOfCause(cause, r) {
    var vs = (E.CAUSE_VOICES && E.CAUSE_VOICES[cause]) || EMPTY, ok = vs.filter(function (v) { return v !== 'HELPER' && v !== 'DOOR' && v !== 'OWNER' && v !== 'SOUND'; });
    return ok.length ? r.pick(ok) : r.pick(['KID', 'REGULAR', 'POSTS']);
  }

  /* afterShow(state, showId) -> the posts it made (5 to 8), once per show. The night's lessons come first, each on a
   * post that carries it; then the comments of the people who were there; then the causes nobody spoke for; then posts
   * about the night as a whole, and a band on the bill. A show with no result makes nothing. */
  function afterShow(state, showId) {
    var f = ensure(state), show = state.shows && state.shows[showId], res = show && show.result, r, sp, made = [], want, slots, dirs = {}, said = {}, i, c, k, p, lessons, bands, hs, b, tier, day, regs, reg, thanks;
    if (!res || f.shows[showId]) return made;
    r = rng(state);
    f.shows[showId] = { day: num(show.day, today(state)), morning: false };
    want = r.int(F.afterShow[0], F.afterShow[1]);
    slots = slotsFor(state, show); day = num(show.day, today(state));
    (res.causes || EMPTY).forEach(function (x) { if (x && x.cause && dirs[x.cause] === undefined) dirs[x.cause] = x.d >= 0 ? 1 : -1; });
    function push(p) { if (p) made.push(p); }
    /* round 3: a clicker far off the cash box earns no praise for the count, in the lessons, the comments or anywhere else */
    var noDoorPraise = dirs.DOOR_COUNT > 0 && has('Ratings', 'doorGapBig') && SB.Ratings.doorGapBig(res);
    if (noDoorPraise) said.DOOR_COUNT = true;

    /* 1. the night's lessons, one post each */
    lessons = (res.irl && res.irl.lessons) || EMPTY;
    if (res.irl && typeof res.irl.settle === 'string') lessons = lessons.concat([res.irl.settle]);
    for (i = 0; i < lessons.length && made.length < want; i++) {
      k = lessons[i]; if (typeof k !== 'string' || k.indexOf(':') <= 0) continue;
      c = k.indexOf('cause:') === 0 ? k.slice(6) : null;
      if (c === 'DOOR_COUNT' && noDoorPraise) continue;
      if (c) said[c] = true;
      sp = speaker(state, show, c ? voiceOfCause(c, r) : 'REGULAR');
      push(post(state, r, { showId: showId, day: day, kind: sp.kind, voice: sp.voice, byId: sp.byId, body: lessonBody(state, k, dirs, slots),
                            cause: c, dir: c ? (dirs[c] || -1) : -1, lessonKey: k, likes: likesFor(state, show, r, 'SHOW') }));
    }
    /* 1b. a named regular who came writes one, under their own handle (round 3, B6) */
    regs = has('Crowd', 'cameTo') ? SB.Crowd.cameTo(state, showId).filter(function (x) { return x && !x.gone && x.handle; }) : EMPTY;
    if (regs.length && made.length < want) {
      reg = regs.length > 1 ? r.pick(regs) : regs[0];
      k = slots.full ? 'FULL' : (res.verdict === 'ROUGH' || res.verdict === 'THIN' ? 'ROUGH' : 'GOOD');
      push(post(state, r, { showId: showId, day: day, kind: 'SHOW', voice: 'REGULAR', byId: reg.personId, handle: reg.handle, regular: true,
                            body: say(state, 'regulars.POST.' + k, regSlots(state, slots, reg.personId)), dir: k === 'ROUGH' ? -1 : 1, likes: likesFor(state, show, r, 'SHOW') }));
    }
    /* 2. the comments: the people who were there, in their own handles */
    (res.comments || EMPTY).forEach(function (cm) {
      var wrong = cm.hid && cm.hid.wrong, band, kind;
      if (made.length >= want || !cm || !cm.cause || said[cm.cause] || cm.voice === 'DOOR' || cm.voice === 'HELPER') return;
      said[cm.cause] = true;
      band = cm.voice === 'TOURING' || cm.voice === 'LOCAL_BAND'; kind = band ? 'BAND' : 'SHOW';
      push(post(state, r, { showId: showId, day: day, kind: kind, voice: cm.voice, byId: cm.byId || null, body: causeLine(state, cm.cause, cm.dir, slots),
                            cause: cm.cause, dir: cm.dir > 0 ? 1 : -1, lessonKey: !wrong && E.CAUSE[cm.cause] ? 'cause:' + cm.cause : null, likes: likesFor(state, show, r, kind) }));
    });
    /* 3. one band on the bill, by how they were looked after */
    hs = res.hostScores || {}; bands = Object.keys(hs);
    if (res.deltas && Array.isArray(res.deltas.bands) && res.deltas.bands.length) bands = res.deltas.bands.map(function (x) { return x.bandId; });
    if (bands.length && made.length < want) {
      b = r.pick(bands);
      /* thanks that mention food only on a night the show really fed the bands (fix list F30) */
      thanks = fedBands(show) && usable('band.THANKS_FED') && r.chance(0.5) ? 'band.THANKS_FED' : 'band.THANKS';
      if (state.bands && state.bands[b]) push(post(state, r, { showId: showId, day: day, kind: 'BAND', voice: state.bands[b].local ? 'LOCAL_BAND' : 'TOURING', byId: b,
                                                              body: say(state, num(hs[b], 0) >= 0 ? thanks : 'band.SORE', slots), dir: num(hs[b], 0) >= 0 ? 1 : -1, likes: likesFor(state, show, r, 'BAND') }));
    }
    /* 4. the causes nobody spoke for, biggest first */
    (res.causes || EMPTY).slice().sort(function (a, b2) { return Math.abs(num(b2.d, 0)) - Math.abs(num(a.d, 0)); }).forEach(function (x) {
      if (made.length >= want || !x || !E.CAUSE[x.cause] || said[x.cause] || Math.abs(num(x.d, 0)) < 1) return;
      said[x.cause] = true; sp = speaker(state, show, voiceOfCause(x.cause, r));
      push(post(state, r, { showId: showId, day: day, kind: sp.kind, voice: sp.voice, byId: sp.byId, body: causeLine(state, x.cause, x.d, slots),
                            cause: x.cause, dir: x.d >= 0 ? 1 : -1, lessonKey: 'cause:' + x.cause, likes: likesFor(state, show, r, 'SHOW') }));
    });
    /* 5. the night as a whole */
    tier = res.verdict === 'WALL' ? 'TALKED' : (res.verdict || 'HELD');
    for (i = 0; made.length < want && i < 8; i++) {
      push(post(state, r, { showId: showId, day: day, kind: 'SHOW', voice: r.pick(['KID', 'REGULAR', 'POSTS']), body: say(state, 'tier.' + tier, slots),
                            dir: tier === 'ROUGH' || tier === 'THIN' ? -1 : 1, likes: likesFor(state, show, r, 'SHOW') }));
      if (SB.text.off === false && !usable('tier.' + tier)) break;
    }
    return made;
  }

  /* the morning after: 3 to 6 posts, an old head and somebody from out of town among them */
  function morning(state, showId, day) {
    var show = state.shows && state.shows[showId], res = show && show.result, r = rng(state), made = [], n, kinds = [], slots, good, i, k, used = {}, bad, p;
    if (!res) return made;
    slots = slotsFor(state, show); good = ['GOOD', 'TALKED', 'WALL'].indexOf(res.verdict) >= 0;
    n = r.int(F.morning[0], F.morning[1]);
    kinds.push('OLDHEAD'); kinds.push('OUTOFTOWN');
    while (kinds.length < n) kinds.push(r.chance(0.5) ? 'STORY' : 'COMPLAINT');
    kinds = r.shuffle(kinds);
    ensure(state).posts.forEach(function (x) { if (x.showId === showId && x.cause) used[x.cause] = true; });
    bad = (res.causes || EMPTY).filter(function (x) { return x && E.CAUSE[x.cause] && !x.hidden && num(x.d, 0) <= -1; })
                               .sort(function (a, b) { return a.d - b.d; });
    for (i = 0; i < kinds.length; i++) {
      k = kinds[i]; p = null;
      if (k === 'OLDHEAD') p = post(state, r, { showId: showId, day: day, kind: 'OLDHEAD', voice: 'OLD_HEAD', body: say(state, good ? 'oldhead.UP' : 'oldhead.DOWN', slots), dir: good ? 1 : -1, likes: likesFor(state, show, r, 'SHOW') });
      else if (k === 'OUTOFTOWN') p = post(state, r, { showId: showId, day: day, kind: 'OUTOFTOWN', voice: 'TOURING', body: say(state, 'outoftown.SHOW', slots), dir: 1, likes: likesFor(state, show, r, 'SHOW') });
      else if (k === 'COMPLAINT') {
        while (bad.length && used[bad[0].cause]) bad.shift();
        if (bad.length) {
          used[bad[0].cause] = true;
          p = post(state, r, { showId: showId, day: day, kind: 'SHOW', voice: voiceOfCause(bad[0].cause, r), body: causeLine(state, bad[0].cause, -1, slots),
                               cause: bad[0].cause, dir: -1, lessonKey: 'cause:' + bad[0].cause, likes: likesFor(state, show, r, 'SHOW') });
        } else p = post(state, r, { showId: showId, day: day, kind: 'SHOW', voice: r.pick(['KID', 'REGULAR']), body: say(state, 'morning.COMPLAINT', slots), dir: -1, likes: likesFor(state, show, r, 'SHOW') });
      } else p = post(state, r, { showId: showId, day: day, kind: 'SHOW', voice: r.pick(['KID', 'REGULAR', 'POSTS']), body: say(state, 'morning.STORY', slots), dir: 1, likes: likesFor(state, show, r, 'SHOW') });
      if (p) made.push(p);
    }
    return made;
  }

  function townPost(state, day) {
    var r = rng(state), slots = { town: cityName(state), band: '', room: '', n: 0, dow: SB.time.fmt(day, 'dow').toLowerCase() }, k = r.int(0, 9), p;
    if (k <= 5) p = post(state, r, { day: day, kind: 'TOWN', voice: r.pick(['KID', 'REGULAR', 'LOCAL_BAND']), body: say(state, 'town', slots), likes: r.int(0, 14) });
    else if (k <= 7) p = post(state, r, { day: day, kind: 'OLDHEAD', voice: 'OLD_HEAD', body: say(state, 'oldhead.TOWN', slots), likes: r.int(2, 20) });
    else p = post(state, r, { day: day, kind: 'OUTOFTOWN', voice: 'TOURING', body: say(state, 'outoftown.TOWN', slots), likes: r.int(1, 12) });
    return p;
  }

  /* daily(state) -> records[]. The day tick calls it once a day: the morning after each played show, and now and then a
   * post about the town (C.FEED.townPerWeek). A FEED record (t 'NEWS', k 'FEED') lists the posts it made. */
  function daily(state) {
    var f = ensure(state), day = today(state), out = [], made = [], ids = Object.keys(f.shows), i, s, r;
    for (i = 0; i < ids.length; i++) {
      s = f.shows[ids[i]];
      if (!s || s.morning || day <= num(s.day, day)) continue;
      s.morning = true;
      made = made.concat(morning(state, ids[i], day));
      out.push({ t: 'NEWS', k: 'FEED', day: day, half: state.clock && state.clock.cursor ? state.clock.cursor.half : null, showId: ids[i], text: '',
                 posts: made.filter(function (p) { return p.showId === ids[i]; }).map(function (p) { return p.id; }) });
    }
    if (f.townDay !== day) {
      f.townDay = day;
      r = rng(state);
      if (r.chance(num(F.townPerWeek, 2) / 7)) {
        s = townPost(state, day);
        if (s) out.push({ t: 'NEWS', k: 'FEED', day: day, half: state.clock && state.clock.cursor ? state.clock.cursor.half : null, showId: null, text: '', posts: [s.id] });
      }
    }
    for (i = ids.length - 1; i >= 0; i--) if (f.shows[ids[i]] && f.shows[ids[i]].morning && day - num(f.shows[ids[i]].day, day) > 60) delete f.shows[ids[i]];
    return out;
  }

  /* ---------------- reading ---------------- */

  /* list(state, { showId, kind, fresh, lesson }) -> posts, newest first. Posts dated after today are not shown yet. */
  function list(state, opts) {
    var f = ensure(state), day = today(state), o = opts || {};
    return f.posts.filter(function (p) {
      if (p.day > day) return false;
      if (o.showId !== undefined && o.showId !== null && p.showId !== o.showId) return false;
      if (o.kind && p.kind !== o.kind) return false;
      if (o.fresh && p.n <= f.readN) return false;
      if (o.lesson && !p.lessonKey) return false;
      return true;
    }).sort(function (a, b) { return b.n - a.n; });
  }
  /* fresh(state[, { any }]) -> true when there are posts about a show the player hasn't looked at (any: town posts too) */
  function fresh(state, opts) {
    var any = opts && opts.any;
    return list(state, { fresh: true }).some(function (p) { return any || p.showId; });
  }
  /* read(state) -> marks every post up to now as seen. The feed screen calls it when it is opened. */
  function read(state) {
    var f = ensure(state), l = list(state, {});
    if (l.length) f.readN = Math.max(f.readN, l[0].n);
    return f.readN;
  }
  function get(state, postId) {
    var posts = ensure(state).posts, i;
    for (i = 0; i < posts.length; i++) if (posts[i].id === postId) return posts[i];
    return null;
  }

  /* ---------------- filing and reposting ---------------- */

  /* file(state, postId) -> Result & { key, already }. Files the lesson the post carries on the cheat sheets. */
  function file(state, postId) {
    var p = get(state, postId), fresh1;
    if (!p) return no(E.REFUSE.INVALID, 'unknown post');
    if (!p.lessonKey) return no(E.REFUSE.INVALID, 'this post has no lesson');
    if (p.filed !== null && p.filed !== undefined) return SB.util.yes({ key: p.lessonKey, already: true });
    fresh1 = has('IRL', 'file') ? SB.IRL.file(state, p.lessonKey) : false;
    p.filed = today(state);
    return SB.util.yes({ key: p.lessonKey, already: !fresh1 });
  }

  /* the player's next show that has been announced, or null */
  function nextAnnounced(state) {
    var day = today(state), best = null;
    Object.keys(state.shows || {}).forEach(function (id) {
      var s = state.shows[id];
      if (!s || s.status !== 'CONFIRMED' || num(s.day, -1) < day || !s.promo || s.promo.announce === null || s.promo.announce === undefined) return;
      if (!best || s.day < best.day) best = s;
    });
    return best;
  }

  /* canRepost(state, postId) -> Result. Reads only. */
  function canRepost(state, postId) {
    var f = ensure(state), p = get(state, postId), day = today(state), ok;
    if (!p || p.day > day) return no(E.REFUSE.INVALID, 'unknown post');
    if (p.reposted !== null && p.reposted !== undefined) return no(E.REFUSE.ALREADY, '');
    if (num(f.reposts[day], 0) >= num(F.maxPerDay, 4)) return no(E.REFUSE.TOO_MANY, '');
    if (has('Week', 'fits')) { ok = SB.Week.fits(state, F.repostHours); if (ok && ok.ok === false) return ok; }
    return SB.util.yes();
  }

  /* repost(state, postId) -> Result & { records, followers, name, hype, showId }. Spends C.FEED.repostHours tonight,
   * at most C.FEED.maxPerDay a day. Adds followers and a little name; with an announced show ahead, adds to that show's
   * reach (show.promo.hype, up to C.FEED.repost.hypeMax). */
  function repost(state, postId) {
    var f = ensure(state), p, day = today(state), ok = canRepost(state, postId), sp, R = F.repost, show, h0, h1, records = [], rr;
    if (!ok.ok) return ok;
    p = get(state, postId);
    if (has('Week', 'spend')) { sp = SB.Week.spend(state, F.repostHours); if (sp && sp.ok === false) return sp; if (sp && sp.records) records = records.concat(sp.records); }
    f.reposts[day] = num(f.reposts[day], 0) + 1;
    Object.keys(f.reposts).forEach(function (d) { if (Number(d) < day - 7) delete f.reposts[d]; });
    p.reposted = day;
    if (has('Game', 'adjustFollowers')) SB.Game.adjustFollowers(state, R.followers, 'REPOST');
    if (has('Game', 'adjustName')) { rr = SB.Game.adjustName(state, R.name, 'REPOST', { postId: p.id }); if (rr) records.push(rr); }
    show = nextAnnounced(state); h0 = 0; h1 = 0;
    if (show) {
      h0 = num(show.promo.hype, 0); h1 = Math.min(num(R.hypeMax, .1), h0 + num(R.hype, .02));
      show.promo.hype = Math.round(Math.max(h0, h1) * 1000) / 1000;
    }
    return SB.util.yes({ records: records, followers: R.followers, name: R.name, hype: show ? Math.round((show.promo.hype - h0) * 1000) / 1000 : 0, showId: show ? show.id : null });
  }

  return { ensure: ensure, afterShow: afterShow, daily: daily, list: list, fresh: fresh, read: read, get: get, file: file,
           canRepost: canRepost, repost: repost, nextAnnounced: nextAnnounced, handleOf: function (state, byId) { return handleOf(state, byId, rng(state)); },
           personHandle: personHandle, fedBands: fedBands };
});
