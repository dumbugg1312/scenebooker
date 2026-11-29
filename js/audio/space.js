/* Scene Booker — js/audio/space.js
 * SB.Space: the air around you. None of it is a cue; it is the place.
 *   - the desk: the room's own tone and what comes in the window (crickets, or rain on a rainy day), very low,
 *     under the mixtape. When the tape is stopped it is what you hear.
 *   - the show night: you work the door, the band plays in the next room. Their own loop (SB.Audio.loopFor) comes
 *     through the wall, the talk in the room grows with the count, the street swells in each time the door opens,
 *     people cheer when a set ends, the odd bottle or chair between, the street (or the rain) outside.
 *   - the pause menu muffles the music and the air (never the menu's own clicks), like a game holding its breath.
 * Anti-repetition: every bed is two copies of its recording, looped at different lengths and speeds, panned apart,
 * so the 20 second files never come round the same way twice.
 * Sound goes through SB.Sfx's AudioContext (SB.Sfx.audio()); the beds are the cutscene recordings
 * (assets/cutscene/amb/). Hears the game on its own (a tick reads the route, the game, the cutscene) plus
 * SB.Sfx.night(r) passing the night's records on. Follows the 'sound' preference. With no AudioContext (Node,
 * the smoke test) every call is a no-op, and nothing here throws into the game.
 *   night(r)   a show night record as it is staged (js/audio/sfx.js forwards them)
 *   now()      { mode: 'desk' | 'night' | null, beds: [names], band: bandId | null, fill }   for tests and the debugger
 */
(function (SB) {
  'use strict';

  var W = typeof window !== 'undefined' ? window : null;
  var D = typeof document !== 'undefined' ? document : null;
  var BASE = (W && W.SB_ASSET_BASE) || '';
  var AMB = 'assets/cutscene/amb/';

  /* levels in dB, times in seconds */
  /* The beds are mastered at -26.4 LUFS (tools/cutscene-audio/build.py) and the loops at -16.4, so these gains put
   * the desk's room near -46 LUFS (the tape plays near -34: the room is under it, and there when it stops) and the
   * night, which has no tape, with the band near -24 through the wall and a full room's talk near -26. */
  var DESK = { room: -20, out: -22, rain: -18 };
  var NIGHT = { empty: -12, talk0: -14, talk1: 0, listen: -7, out: -12, rain: -8, band: -9, swell: 7 };
  var IN = 2.5, OUT = 1.4, TICK_MS = 300;
  /* how the room sounds from the door: what talk it has, what is outside, how thick the wall to the band is (Hz),
   * what it is when the inner door swings (Hz), and the room's own echo [seconds long, decay s, wet] (a house is dry,
 * a hall rings). A house has no wall to speak of; a club has a real one. */
  var ROOMS = {
    HOUSE:   { talk: 'chatter', out: 'crickets', wall: 2600, open: 6000, scatter: null,        echo: [0.35, 0.08, 0.10] },
    DIY:     { talk: 'chatter', out: 'street',   wall: 1800, open: 5000, scatter: 'cs.chairs', echo: [0.9, 0.22, 0.30] },
    HALL:    { talk: 'chatter', out: 'street',   wall: 1400, open: 4500, scatter: 'cs.chairs', echo: [2.0, 0.55, 0.45] },
    SHOP:    { talk: 'chatter', out: 'street',   wall: 2000, open: 5500, scatter: null,        echo: [0.6, 0.14, 0.18] },
    BAR:     { talk: 'bar',     out: 'street',   wall: 1100, open: 4000, scatter: 'cs.bottle', echo: [0.7, 0.16, 0.22] },
    CLUB:    { talk: 'bar',     out: 'street',   wall: 800,  open: 3500, scatter: 'cs.bottle', echo: [1.1, 0.28, 0.32] },
    BIG:     { talk: 'crowd',   out: 'street',   wall: 700,  open: 3000, scatter: 'cs.bottle', echo: [2.4, 0.7, 0.5] },
    OUTDOOR: { talk: 'chatter', out: 'crickets', wall: 3500, open: 6500, scatter: null,        echo: [0.25, 0.05, 0.05] }
  };
  var CACHE_MAX = 8;

  function db(x) { return Math.pow(10, x / 20); }
  function num(x) { return typeof x === 'number' && isFinite(x); }
  function warn(msg) { try { if (SB.log) SB.log('warn', 'SB.Space', msg); } catch (e) { /* fine */ } }
  function level() { try { return SB.Sfx && SB.Sfx.level ? SB.Sfx.level() : 0; } catch (e) { return 0; } }
  function game() { try { return SB.UI && SB.UI.game ? SB.UI.game() : null; } catch (e) { return null; } }
  function route() { try { return SB.UI && SB.UI.route ? SB.UI.route() : null; } catch (e) { return null; } }

  /* ---------------------------------------------------------------- */
  /* the graph                                                         */
  /* ---------------------------------------------------------------- */
  var g = null;
  function graph() {
    var a, c;
    if (g) return g;
    try { if (W.location && W.location.protocol === 'file:') return null; } catch (e) { /* try it */ }
    try { a = SB.Sfx && SB.Sfx.audio ? SB.Sfx.audio() : null; } catch (e) { a = null; }
    if (!a || !a.ctx) return null;
    try {
      c = a.ctx;
      g = { ctx: c, a: a };
      g.out = c.createGain(); g.out.gain.value = level(); g.out.connect(a.world || c.destination);
      g.focus = c.createGain(); g.focus.gain.value = 1; g.focus.connect(g.out);
      g.desk = c.createGain(); g.desk.gain.value = 0; g.desk.connect(g.focus);
      g.night = c.createGain(); g.night.gain.value = 0; g.night.connect(g.out);
      /* the wall between the door and the band: two gentle lowpasses, then how loud, and a little of the room */
      g.lp = c.createBiquadFilter(); g.lp.type = 'lowpass'; g.lp.Q.value = 0.4; g.lp.frequency.value = 1500;
      g.lp2 = c.createBiquadFilter(); g.lp2.type = 'lowpass'; g.lp2.Q.value = 0.4; g.lp2.frequency.value = 1500;
      g.band = c.createGain(); g.band.gain.value = 0;
      g.send = c.createGain(); g.send.gain.value = 0.22;
      g.lp.connect(g.lp2); g.lp2.connect(g.band); g.band.connect(g.night);
      g.band.connect(g.send); if (a.verb) g.send.connect(a.verb);
      /* the band's room rings before the wall takes the top off it: songs go in at g.pre */
      g.pre = c.createGain(); g.pre.connect(g.lp);
      g.echo = c.createConvolver(); g.echoWet = c.createGain(); g.echoWet.gain.value = 0;
      g.pre.connect(g.echo); g.echo.connect(g.echoWet); g.echoWet.connect(g.lp);
      /* the street door: what is outside goes through this, opened a little each time someone comes in */
      g.door = c.createBiquadFilter(); g.door.type = 'lowpass'; g.door.Q.value = 0.5; g.door.frequency.value = 900;
      g.doorGain = c.createGain(); g.doorGain.gain.value = 1;
      g.door.connect(g.doorGain); g.doorGain.connect(g.night);
    } catch (e2) { g = null; warn('no graph: ' + (e2 && e2.message)); }
    return g;
  }
  /* a room's echo: decaying noise, the highs dying first; longer and darker for a bigger room */
  function echoIR(len, decay) {
    var c = g.ctx, n = Math.max(1, Math.floor(c.sampleRate * len)), ir = c.createBuffer(2, n, c.sampleRate), ch, d, i, t, lp, k;
    for (ch = 0; ch < 2; ch++) {
      d = ir.getChannelData(ch); lp = 0;
      for (i = 0; i < n; i++) {
        t = i / c.sampleRate; k = 0.3 + 0.65 * Math.min(1, t / len);
        lp += (Math.random() * 2 - 1 - lp) * (1 - k);
        d[i] = lp * Math.exp(-t / decay) * (t < 0.01 ? t / 0.01 : 1);
      }
    }
    return ir;
  }
  function setEcho(rm) {
    try { g.echo.buffer = echoIR(rm.echo[0], rm.echo[1]); to(g.echoWet.gain, rm.echo[2], 0.3); } catch (e) { /* dry, then */ }
  }
  function to(param, v, secs) {
    try { var t = g.ctx.currentTime; param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); param.setTargetAtTime(v, t, Math.max(0.01, secs / 3)); } catch (e) { /* fine */ }
  }

  /* ---------------------------------------------------------------- */
  /* recordings: decoded once, a few kept                              */
  /* ---------------------------------------------------------------- */
  var cache = {}, clock = 0;
  function buffer(url) {
    var e = cache[url];
    if (e) { e.at = ++clock; return e.p; }
    e = cache[url] = { p: null, at: ++clock };
    e.p = W.fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + ': ' + r.status);
      return r.arrayBuffer();
    }).then(function (ab) {
      return new Promise(function (ok, no) {
        var t = setTimeout(function () { no(new Error(url + ': decode timed out')); }, 8000);
        g.ctx.decodeAudioData(ab, function (b) { clearTimeout(t); e.buf = b; ok(b); }, function (err) { clearTimeout(t); no(err || new Error(url + ': not decoded')); });
      });
    });
    e.p.catch(function () { if (cache[url] === e) delete cache[url]; });
    trim();
    return e.p;
  }
  function trim() {
    var urls = Object.keys(cache), busy = {};
    if (urls.length <= CACHE_MAX) return;
    beds.forEach(function (b) { busy[b.url] = true; });
    if (bandV) { busy[bandV.url] = true; if (bandV.song) { busy[bandV.song.open] = true; busy[bandV.song.end] = true; } }
    urls.filter(function (u) { return !busy[u]; }).sort(function (x, y) { return cache[x].at - cache[y].at; })
      .slice(0, urls.length - CACHE_MAX).forEach(function (u) { delete cache[u]; });
  }

  /* ---------------------------------------------------------------- */
  /* a bed: one recording as two loops that drift against each other   */
  /* ---------------------------------------------------------------- */
  var beds = [];
  function Bed(name, dest, dB, fade) {
    var self = this;
    this.name = name; this.url = BASE + AMB + name + '.mp3'; this.dead = false; this.srcs = [];
    this.gain = g.ctx.createGain(); this.gain.gain.value = 0; this.gain.connect(dest);
    this.want = dB;
    buffer(this.url).then(function (buf) {
      if (self.dead) return;
      self.start(buf);
      to(self.gain.gain, db(self.want), fade || IN);
    }, function (e) { warn(name + ': ' + (e && e.message)); });
    beds.push(this);
  }
  Bed.prototype.start = function (buf) {
    var c = g.ctx, self = this, len = buf.duration;
    [{ pan: -0.3, rate: 1, a: 0, b: len, lvl: 0.72 }, { pan: 0.3, rate: 0.983, a: Math.min(2.3, len * 0.12), b: Math.max(len * 0.5, len - 3.7), lvl: 0.62 }].forEach(function (L) {
      var s = c.createBufferSource(), gg = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      s.buffer = buf; s.loop = true; s.loopStart = L.a; s.loopEnd = L.b; s.playbackRate.value = L.rate;
      gg.gain.value = L.lvl;
      s.connect(gg);
      if (p) { p.pan.value = L.pan; gg.connect(p); p.connect(self.gain); } else gg.connect(self.gain);
      s.start(c.currentTime + 0.02, L.a + Math.random() * (L.b - L.a));
      self.srcs.push({ s: s, g: gg, p: p });
    });
  };
  Bed.prototype.level = function (dB, secs) { this.want = dB; if (this.srcs.length) to(this.gain.gain, db(dB), secs || 1); };
  Bed.prototype.stop = function (fade) {
    var self = this;
    if (this.dead) return;
    this.dead = true;
    to(this.gain.gain, 0, fade || OUT);
    setTimeout(function () {
      self.srcs.forEach(function (x) { try { x.s.stop(); x.s.disconnect(); x.g.disconnect(); if (x.p) x.p.disconnect(); } catch (e) { /* gone */ } });
      try { self.gain.disconnect(); } catch (e2) { /* gone */ }
      self.srcs = [];
    }, (fade || OUT) * 1000 + 400);
    beds = beds.filter(function (b) { return b !== self; });
  };

  /* ---------------------------------------------------------------- */
  /* where you are                                                     */
  /* ---------------------------------------------------------------- */
  var mode = null, nightBeds = {}, room = ROOMS.DIY, cap = 60, heads = 0, inSet = false, ended = false;
  var bandV = null, bandId = null, lastDoor = 0, scatterT = null;

  function today(s) {
    var day = s && s.clock ? s.clock.day : null;
    return num(day) ? day : null;
  }
  function weatherOn(s, day) {
    try { return (s.truth && s.truth.weather && s.truth.weather[day]) || (s.town && s.town.forecast && s.town.forecast[day]) || null; } catch (e) { return null; }
  }

  function wantMode() {
    var s = game(), r = route(), cut = false;
    try { cut = !!(SB.Cutscene && SB.Cutscene.playing && SB.Cutscene.playing()); } catch (e) { cut = false; }
    if (!s || cut || (D && D.hidden) || r === null) return null;
    return r === 'night' ? 'night' : 'desk';
  }

  var desk = {};
  /* what comes in the window, by how far into the evening it is (SB.Week.tonight: hours used of the cap):
   * the street while people are still about, then crickets, then, late, the crickets thinning out. Rain beats all. */
  function outside(s) {
    var t = null, p = 0.5;
    if (weatherOn(s, today(s)) === 'RAIN') return { name: 'rain', db: DESK.rain };
    try { t = SB.Week && SB.Week.tonight ? SB.Week.tonight(s) : null; } catch (e) { t = null; }
    if (t && t.cap > 0) p = Math.min(1.3, (t.used + ((t.stay && t.stay.used) || 0)) / t.cap);
    if (p < 0.3) return { name: 'street', db: DESK.out - 3 };
    if (p < 0.8) return { name: 'crickets', db: DESK.out };
    return { name: 'crickets', db: DESK.out - 5 };
  }
  function enterDesk() {
    var o = outside(game());
    if (!desk.room) desk.room = new Bed('room', g.desk, DESK.room);
    if (!desk.out || desk.out.name !== o.name) { if (desk.out) desk.out.stop(4); desk.out = new Bed(o.name, g.desk, o.db, 5); }
    else if (desk.out.want !== o.db) desk.out.level(o.db, 6);
    to(g.desk.gain, 1, IN);
  }
  function leaveDesk() {
    var was = desk;
    desk = {};
    to(g.desk.gain, 0, OUT);
    if (was.room) was.room.stop(OUT);
    if (was.out) was.out.stop(OUT);
  }

  /* the night before the doors: an empty room and what is outside. NIGHT_START fills in the room's kind. */
  function enterNight() {
    heads = 0; inSet = false; ended = false; cap = 60; room = ROOMS.DIY;
    to(g.lp.frequency, room.wall, 0.1); to(g.lp2.frequency, room.wall, 0.1);
    setEcho(room);
    nightBeds.hush = new Bed('room', g.night, NIGHT.empty);
    to(g.night.gain, 1, IN);
    scatterLater();
  }
  function setOutside(name, dB) {
    if (nightBeds.out && nightBeds.out.name === name) return;
    if (nightBeds.out) nightBeds.out.stop(1.5);
    nightBeds.out = new Bed(name, g.door, dB);
  }
  function leaveNight() {
    var k;
    stopBand(0.8);
    to(g.night.gain, 0, OUT);
    for (k in nightBeds) if (nightBeds[k]) nightBeds[k].stop(OUT);
    nightBeds = {};
    if (scatterT) { clearTimeout(scatterT); scatterT = null; }
  }

  function fill() { return Math.max(0, Math.min(1.2, heads / Math.max(8, cap || 60))); }
  function talkDb() {
    var f = fill(), d = NIGHT.talk0 + (NIGHT.talk1 - NIGHT.talk0) * Math.sqrt(Math.min(1, f));
    return d + (inSet ? NIGHT.listen : 0);
  }
  function retalk(secs) { if (nightBeds.talk) nightBeds.talk.level(talkDb(), secs || 1.5); }

  /* someone comes in: the street door opens a moment, the street swells, then it shuts */
  function doorSwing() {
    var t = Date.now(), c;
    if (t - lastDoor < 1400 || !g) return;
    lastDoor = t; c = g.ctx.currentTime;
    try {
      g.door.frequency.cancelScheduledValues(c); g.doorGain.gain.cancelScheduledValues(c);
      g.door.frequency.setValueAtTime(g.door.frequency.value, c); g.doorGain.gain.setValueAtTime(g.doorGain.gain.value, c);
      g.door.frequency.setTargetAtTime(6000, c, 0.08); g.doorGain.gain.setTargetAtTime(db(NIGHT.swell), c, 0.08);
      g.door.frequency.setTargetAtTime(900, c + 0.9, 0.25); g.doorGain.gain.setTargetAtTime(1, c + 0.9, 0.25);
      /* the inner door swings with it: the band blooms for a breath */
      if (inSet) {
        [g.lp, g.lp2].forEach(function (f) { f.frequency.cancelScheduledValues(c); f.frequency.setValueAtTime(f.frequency.value, c); f.frequency.setTargetAtTime(room.open, c + 0.15, 0.08); f.frequency.setTargetAtTime(room.wall, c + 0.85, 0.3); });
      }
    } catch (e) { /* fine */ }
  }

  /* the band's song: its seamless loop, and where tools/setcut.py cut them, the song's real opening and real ending */
  function bandSong(b) {
    var loop = null, d, sets, x;
    try { loop = SB.Audio && SB.Audio.loopFor ? SB.Audio.loopFor(b) : null; } catch (e) { loop = null; }
    if (!loop || !loop.file) return null;
    d = (SB.Content && SB.Content.loops) || {}; sets = (SB.Content && SB.Content.loopsets) || {};
    x = sets[loop.file];
    return { loop: BASE + (d.base || '') + loop.file,
             open: x && x.open ? BASE + (d.base || '') + x.open : null, openSec: x ? x.openSec : 0,
             end: x && x.end ? BASE + (d.base || '') + x.end : null, endSec: x ? x.endSec : 0 };
  }
  function play(v, buf, at, loop, fadeIn) {
    var c = g.ctx, src = c.createBufferSource(), gg = c.createGain();
    src.buffer = buf; src.loop = !!loop;
    gg.gain.setValueAtTime(fadeIn ? 0 : 1, at); if (fadeIn) gg.gain.linearRampToValueAtTime(1, at + fadeIn);
    src.connect(gg); gg.connect(v.g);
    src.start(at);
    v.srcs.push({ s: src, g: gg });
    return { s: src, g: gg };
  }
  /* SET_START: the band kicks in with the real top of their song; if the set outlasts it, the loop carries on */
  function startBand(id) {
    var s = game(), b = s && s.bands ? s.bands[id] : null, song = bandSong(b), v, c;
    stopBand(0.3);
    bandId = id;
    if (!song) return;
    c = g.ctx;
    v = bandV = { url: song.loop, song: song, srcs: [], g: c.createGain(), at: 0 };
    v.g.gain.value = 1; v.g.connect(g.pre);
    to(g.band.gain, db(NIGHT.band + 3 * Math.min(1, fill())), 0.3);
    /* some nights the amp hums up first: a guitar's feedback, quiet, from the next room */
    if (Math.random() < 0.4) { try { SB.Sfx.play('cs.feedback', { gain: -12, pan: 0.1, gap: 0 }); } catch (e) { /* fine */ } }
    if (song.end) buffer(song.end).catch(function () { /* the loop just fades then */ });
    (song.open ? buffer(song.open) : Promise.reject(new Error('no opening'))).then(function (ob) {
      var t0;
      if (bandV !== v || mode !== 'night') return;
      t0 = c.currentTime + 0.7; v.at = t0;
      play(v, ob, t0, false, 0);
      buffer(song.loop).then(function (lb) {
        var x;
        if (bandV !== v) return;
        x = play(v, lb, Math.max(c.currentTime + 0.05, t0 + ob.duration - 1.2), true, 1.0);
        v.loopSrc = x;
      }, function () { /* the opening was the set */ });
    }, function () {
      buffer(song.loop).then(function (lb) { if (bandV === v && mode === 'night') { v.at = c.currentTime + 0.7; play(v, lb, v.at, true, 0.05); } },
        function (e) { warn('band ' + id + ': ' + (e && e.message)); });
    });
  }
  /* SET_END: the real last bars of the song, crossfaded in, ringing out; -> seconds until the music stops */
  function endBand() {
    var v = bandV, c = g.ctx, eb, t, x, ring;
    if (!v) return 0;
    eb = v.song.end && cache[v.song.end] ? cache[v.song.end].buf : null;
    if (!eb || !v.srcs.length) { stopBand(0.35); return 0.35; }
    t = c.currentTime + 0.05;
    v.srcs.forEach(function (o) {
      try { o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + 0.45); o.s.stop(t + 0.5); } catch (e) { /* not started yet */ }
    });
    x = play(v, eb, t, false, 0.4);
    v.srcs = [x];
    bandV = null; bandId = null;
    ring = eb.duration;
    setTimeout(function () { try { x.s.disconnect(); v.g.disconnect(); } catch (e) { /* gone */ } }, (ring + 0.5) * 1000);
    return ring;
  }
  function stopBand(fade) {
    var v = bandV, t;
    bandV = null; bandId = null;
    if (!g || !v) return;
    t = g.ctx.currentTime;
    try { v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, (fade || 0.35) / 3); } catch (e) { /* fine */ }
    setTimeout(function () { v.srcs.forEach(function (o) { try { o.s.stop(); o.s.disconnect(); o.g.disconnect(); } catch (e) { /* gone */ } }); try { v.g.disconnect(); } catch (e2) { /* gone */ } }, ((fade || 0.35) + 0.4) * 1000);
  }

  /* the odd bottle set down, a chair scraped: never close together, more of them when the room is full */
  function scatterLater() {
    if (scatterT) clearTimeout(scatterT);
    scatterT = setTimeout(function () {
      scatterT = null;
      if (mode !== 'night') return;
      if (room.scatter && !ended && heads > 3 && Math.random() < 0.35 + 0.5 * Math.min(1, fill())) {
        try { SB.Sfx.play(room.scatter, { gain: inSet ? -16 : -11, pan: (Math.random() * 2 - 1) * 0.7, gap: 3000 }); } catch (e) { /* fine */ }
      }
      scatterLater();
    }, 6000 + Math.random() * 9000);
  }

  function night(r) {
    var s, rm, show, wx, ring;
    if (!r || !g || mode !== 'night') return;
    try {
      if (r.t === 'NIGHT_START') {
        s = game(); show = s && s.shows ? s.shows[r.showId] : null;
        rm = s && s.rooms && r.roomId ? s.rooms[r.roomId] : null;
        room = ROOMS[rm && rm.kind] || ROOMS.DIY; cap = num(r.cap) && r.cap > 0 ? r.cap : 60;
        to(g.lp.frequency, room.wall, 0.2); to(g.lp2.frequency, room.wall, 0.2);
        setEcho(room);
        wx = show ? weatherOn(s, show.day) : null;
        setOutside(wx === 'RAIN' ? 'rain' : room.out, wx === 'RAIN' ? NIGHT.rain : NIGHT.out);
        if (nightBeds.hush) nightBeds.hush.level(NIGHT.empty - 4, 4);
        if (!nightBeds.talk) nightBeds.talk = new Bed(room.talk, g.night, talkDb(), 3);
        doorSwing();
      } else if (r.t === 'ARRIVALS') {
        if (num(r.heads)) { if (r.heads > heads) doorSwing(); heads = r.heads; }
        retalk(2);
      } else if (r.t === 'SET_START') {
        if (num(r.present)) heads = r.present;
        inSet = true; retalk(1.2);
        startBand(r.bandId);
      } else if (r.t === 'SET_END') {
        if (num(r.present)) heads = r.present;
        inSet = false;
        ring = endBand();
        /* the cheer comes as the last chord dies, the talk comes back after it */
        if (heads > 2) { try { SB.Sfx.play('cs.cheer', { gain: Math.min(0, -13 + 9 * Math.min(1, fill()) + (r.peak ? 3 : 0)), delay: Math.round(Math.max(0.26, ring - 1.6) * 1000), gap: 0 }); } catch (e) { /* fine */ } }
        setTimeout(function () { retalk(2.5); }, Math.max(900, (ring - 0.5) * 1000));
      } else if (r.t === 'LEAVES') {
        if (num(r.count)) heads = Math.max(0, heads - r.count);
        doorSwing(); retalk(3);
      } else if (r.t === 'NIGHT_END' || r.t === 'SETTLE_LINE' || r.t === 'SETTLE_DONE') {
        if (!ended) { ended = true; inSet = false; stopBand(1.2); heads = Math.round(heads * 0.15); retalk(8); }
      }
    } catch (e2) { warn('night: ' + (e2 && e2.message)); }
  }

  /* ---------------------------------------------------------------- */
  /* the tick: which place, the menu's muffle, the sound preference    */
  /* ---------------------------------------------------------------- */
  var muffled = false, focused = false;
  function ambVol() { var v = NaN; try { v = Number(SB.UI.prefs.get('ambVol')); } catch (e) { v = NaN; } return v >= 0 && v <= 1 ? v : 1; }
  function tick() {
    var want, m, fo;
    try {
      m = !!(D && D.querySelector('.pm'));
      if (m !== muffled) { muffled = m; if (SB.Sfx && SB.Sfx.muffle) SB.Sfx.muffle(m); }
      if (!g) { if (!(SB.Sfx && SB.Sfx.ready && SB.Sfx.ready())) return; if (!graph()) return; }
      if (g.ctx.state !== 'running') return;
      to(g.out.gain, level() * ambVol(), 0.3);
      fo = mode === 'desk' && route() !== 'desk';
      if (fo !== focused) { focused = fo; to(g.focus.gain, fo ? db(-5) : 1, 0.6); if (SB.Sfx && SB.Sfx.focus) SB.Sfx.focus(fo); }
      want = wantMode();
      if (want === mode) return;
      if (mode === 'desk') leaveDesk(); else if (mode === 'night') leaveNight();
      mode = want;
      if (mode === 'desk') enterDesk(); else if (mode === 'night') enterNight();
    } catch (e) { warn('tick: ' + (e && e.message)); }
  }
  /* a new day can change the weather at the window */
  function weatherCheck() {
    if (mode === 'desk' && g) { try { enterDesk(); } catch (e) { /* fine */ } }
  }

  function boot() {
    if (!D || !W || !(W.AudioContext || W.webkitAudioContext)) return;
    setInterval(tick, TICK_MS);
    setInterval(weatherCheck, 5000);
    D.addEventListener('visibilitychange', tick);
  }
  if (D && typeof D.addEventListener === 'function') {
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
  }

  SB.Space = {
    night: night,
    now: function () { return { mode: mode, beds: beds.map(function (b) { return b.name; }), band: bandId, fill: Math.round(fill() * 100) / 100, muffled: muffled }; }
  };
})(SB);
