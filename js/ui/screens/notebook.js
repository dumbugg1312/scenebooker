/* Scene Booker — ui/screens/notebook.js (the composition book close-up, 07-desk.md sections 2 and 2b)
 * Opened, the composition book is a spread of ruled pages in the booker's own hand and typewriter. Index tabs cut into
 * the edge of the right page move between sections. The left page is the section: what goes with what is a hand-ruled
 * grid of sounds where a cell is a tick, a cross or a question mark that fades in as it becomes known (CROWDS, NIGHTS,
 * HEAR); rooms, bands, nights and towns are margin notes, each a ruled line with its name on a label strip and a range
 * drawn as a scribbled bracket that tightens as you learn; what is moving in town is a little hand-drawn chart per sound
 * with a marker arrow; the people you will not book are torn scraps. Rumors are in pencil, things seen in pen, things
 * known underlined twice. What is new since the book was last opened carries a highlighter swipe. The right page is the
 * entry you are reading.
 * One sign per kind of action (2b): an index tab or tear-off tab chooses, a label strip opens, a grid square opens its
 * entry. Reading matter carries none of them.
 * Reads Notebook.pages / entry / tally, Trends.signs, Harm.list / current. Actions: Harm.remove, Harm.act, through
 * SB.UI.act. Nothing here is computed: every finding, range and word comes from the engine's pages.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.notebook = {
    title: 'Notes',
    empty: {
      CROWDS: 'nothing here yet. you learn what crowds mix by putting them on one bill.',
      BANDS: 'nothing here yet. you learn a band by booking them.',
      ROOMS: 'nothing here yet. you learn a room by booking it.',
      NIGHTS: 'nothing here yet. you learn a night by running it.',
      HEAR: 'nothing here yet. you learn how people hear by telling them.',
      DOOR: 'nothing here yet. you learn what people will pay at the door.',
      TOWNS: 'nothing here yet. you learn a town by playing to it.',
      MOVING: 'nothing here yet. watch what people ask for and what they stop asking for.',
      PEOPLE: 'nothing here yet. you learn people by working with them.',
      HOW: 'nothing here yet. terms land here the first time you meet them.',
      CHAPTERS: 'pick one to look at it again.',
      LIST: 'nobody. this page is for the people you will not book, and why.'
    },
    pickCell: 'pick a square or a note to read what you know',
    /* PEOPLE: who offered what (round 5, B2) */
    offers: {
      title: 'WHO OFFERED WHAT',
      none: 'Nobody has offered anything yet. People you meet on a night out sometimes do.',
      open: 'not taken up yet: it\'s on your next show\'s page',
      onShow: 'on your show {night} at {room}', onShowNoRoom: 'on your show {night}', onShowBare: 'on a show of yours',
      done: 'done',
      asked: '{name} asked for something back.',
      kind: { DOOR: 'will sit your door', SOUND: 'will bring a PA and run sound', FLOOR: 'has a floor and food for the touring band', BAND: 'has a band that will open' }
    },
    scrap: {
      CROWDS: 'who stands next to who. fill it in one bill at a time.',
      BANDS: 'what a band does when the room is not theirs.',
      ROOMS: 'every room has a wall that sounds wrong. find it.',
      NIGHTS: 'write it down before the van is loaded.',
      HEAR: 'ask them. they will tell you more than the numbers.',
      DOOR: 'the door tells the truth, even when the crowd does not.',
      TOWNS: 'a town is just a lot of people who already know each other.',
      MOVING: 'keep watching what people ask for.',
      PEOPLE: 'the ones who show up early and leave late.',
      HOW: 'terms, as they come up.',
      LIST: 'a short list. keep it short.',
      CHAPTERS: 'the story so far.'
    },
    scrapOpen: 'nothing written on this page yet, so the first thing you learn goes here.',
    finding: 'What you found',
    evidence: 'where it came from',
    related: 'see also',
    week: 'wk {n}',
    contested: 'people disagree',
    stale: 'last seen {n} months ago',
    liveSeen: 'You\'ve watched them play. One night doesn\'t say how good they are live. Watch them again.',
    newSince: 'new since you last looked',
    sign: 'Signs',
    noSigns: 'no signs yet.',
    jobsDone: 'jobs you have done, and why they matter',
    learned: "WHAT YOU'VE LEARNED",
    learnedNone: 'Lessons show up here after your first show.',
    callTally: 'your calls this year',
    tallyLine: '{inside} of {shows} shows came inside your call.',
    tallyWidth: 'your calls were {now} wide this year and {then} wide last year.',
    listRemove: 'take them off',
    listRemoveSay: 'Take {name} off the list',
    listSince: 'since wk {n}',
    listMet: 'met',
    listWas: 'was in',
    openMatter: 'something is still open',
    openFrom: 'what you heard',
    asksLeft: '{n} more people you could ask',
    listAdd: 'add someone',
    cellLabel: '{a} with {b}',
    unseen: 'You haven\'t seen these crowds mix yet ({n}). Put two of them on one bill and the pair shows up here.',
    marks: { WORKS: 'goes together', DOESNT: 'does not mix', DEPENDS: 'not sure', NONE: 'nothing yet', SELF: 'the same crowd' },
    chapters: 'Chapters',
    tabSay: 'Turn to {page}',
    pages: 'Sections',
    unknown: '?',
    /* the one tab strip across the top of every notebook page (spec 15 section 14.2) */
    hub: {
      label: 'Notebook',
      tab: { shows: 'THE SHOWS', dates: 'DATES', know: 'WHAT YOU KNOW' },
      say: { shows: 'Turn to the shows you are building and booking', dates: 'Turn to the month: show nights, what is due, work nights and days off',
             know: 'Turn to what you know about crowds, bands, rooms and the town' },
      here: 'you are on this page'
    },
    /* DATES: one month on a page */
    dates: {
      title: 'Dates',
      prev: '<', next: '>',
      prevSay: 'Turn back to {month}', nextSay: 'Turn ahead to {month}',
      dow: 'MON TUE WED THU FRI SAT SUN',
      work: 'work', off: 'off', showNight: 'show night', phoneOff: 'phone off', late: 'late: {job}', more: '+{n} more',
      today: 'today',
      showSay: '{room}, {band}. Open the show.',
      noRoom: 'no room yet', noBand: 'no bands yet',
      daySay: '{date}.',
      sayWork: 'You work the day job, so you get four hours that night.',
      sayOff: 'Day off: about ten hours to work with.',
      sayPhone: 'Your phone is off.',
      sayDue: 'Due: {list}.',
      sayLate: 'Late: {list}.',
      sayToday: 'Today.',
      legend: 'Today is circled. A show night opens its page. Jobs are done from the to-do list on the desk, not from here.',
      empty: 'Nothing on the books this month yet.'
    },
    /* a band's or a room's card, opened from its row as a loose page */
    card: {
      band: 'Their card', room: 'The room\'s card',
      from: 'from {home}', years: '{n} years together', year: 'a year together', year1: 'together less than a year',
      withYou: 'With you: {stage}.', members: 'In the band', played: 'Played {n} of your shows.', playedNone: 'They have not played one of your shows yet.',
      history: 'What you have heard', host: '{name} runs it.', yours: 'You have put on {n} shows here.', yoursNone: 'You have not put on a show here yet.',
      howIn: 'What it takes to get a night here', closed: 'This room has closed.'
    }
  };

  function L(key, ctx) { return SB.text.label('ui.notebook.' + key, ctx); }
  function h(tag, attrs, kids) { return SB.UI.h(tag, attrs, kids); }
  function C() { return SB.UI.C; }
  function D() { return SB.UI.cuDraw; }
  function Kc() { return SB.UI.calKit; }
  function K() { return SB.DeskKit; }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function game() { return SB.UI.game(); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function f(n) { return Math.round(n * 10) / 10; }
  /* a length in phone units: --p is one px of the old 1280 x 800 layout, so everything keeps its place on the stage */
  function pu(n) { return 'calc(var(--p) * ' + n + ')'; }
  function up(t) { return String(t == null ? '' : t).toUpperCase(); }
  /* hero lettering: the title in marker, in two lines when one would have to shrink */
  function bigTitle(text, size, max, say) {
    var t = up(text), k = K(), w = k.markerWidth ? k.markerWidth(t, size) : 0, i, best = -1, parts = [t];
    if (w > max && t.indexOf(' ') > 0) {
      for (i = 1; i < t.length - 1; i++) if (t.charAt(i) === ' ' && (best < 0 || Math.abs(i - t.length / 2) < Math.abs(best - t.length / 2))) best = i;
      if (best > 0) parts = [t.slice(0, best), t.slice(best + 1)];
    }
    return parts.map(function (x) { return Kc().mk(x, size, { max: max, say: false }); });
  }

  var PAGES = ['CROWDS', 'BANDS', 'ROOMS', 'NIGHTS', 'HEAR', 'DOOR', 'TOWNS', 'MOVING', 'PEOPLE', 'HOW', 'LIST', 'CHAPTERS'];
  var DATA_PAGES = ['CROWDS', 'BANDS', 'ROOMS', 'NIGHTS', 'HEAR', 'DOOR', 'TOWNS', 'PEOPLE'];
  /* the second row of tabs on WHAT YOU KNOW: the pages spec 15 section 14.2 names; the others open only when a link asks for them */
  var TAB_PAGES = ['CROWDS', 'BANDS', 'ROOMS', 'NIGHTS', 'HEAR', 'DOOR', 'TOWNS', 'PEOPLE', 'LIST'];
  /* CHAPTERS is the box (09 section 3): every chapter that has opened, each cutscene seen can be watched again (js/ui/story.js) */
  function pageName(p) { return p === 'CHAPTERS' ? L('chapters') : SB.text.label('notePage.' + p); }
  var TONER = '#141413', PAPER = '#f4f2ea', PENCIL = '#77756f';
  var LOOKED = {};   // display memory: the week the book was last opened, per career (for the highlighter swipe)

  function famOf(key) { return String(key || '').split(':')[0]; }
  /* a live-show entry that says "you haven't seen them play yet" when the notebook has them down as seen once (recheck B3) */
  function liveText(key, dir, conf, text) {
    return /^live:/.test(String(key)) && dir === 'NEUTRAL' && conf >= SB.Enums.CONF.HEARD ? L('liveSeen') : text;
  }
  function confName(c) { var out = ''; Object.keys(SB.Enums.CONF).forEach(function (k) { if (SB.Enums.CONF[k] === c) out = SB.text.label('conf.' + k); }); return out; }
  function confCls(c) { return ' nb-c' + (num(c) ? Math.max(0, Math.min(4, c)) : 0); }
  function weeksAgo(s, seen) { var w = s.clock ? s.clock.week : null; return num(w) && num(seen) ? Math.max(0, w - seen) : null; }

  /* ---------------- drawn pieces ---------------- */

  /** a grid square's mark: a tick, a cross or a question mark, in pencil when it is a rumor, darker as it is known */
  function cellMark(cell, cs, isNew) {
    var out = '', c = cell.conf || 0, op = [0, 0.32, 0.6, 0.85, 1][Math.max(0, Math.min(4, c))], ink = c <= 1 ? PENCIL : TONER, seed = 'cm' + (cell.key || 'self') + c;
    if (isNew) out += D().swipe(2, cs / 2, cs - 4, cs * 0.55);
    if (!cell.key) return out + K().hatch(3, 3, cs - 6, cs - 6, { seed: 'self', gap: 4, sw: 1.1, opacity: 0.5 });
    if (!c) return out;
    if (cell.dir === 'WORKS') {
      out += K().path([[cs * 0.2, cs * 0.52], [cs * 0.42, cs * 0.78], [cs * 0.84, cs * 0.18]], { seed: seed, sw: 3, stroke: ink, wob: 0.6, cap: 'square' });
      if (cell.word === 'SAME_CROWD' && c >= 3) out += K().path([[cs * 0.34, cs * 0.5], [cs * 0.52, cs * 0.7], [cs * 0.92, cs * 0.24]], { seed: seed + 'b', sw: 2, stroke: ink, wob: 0.5, cap: 'square' });
    } else if (cell.dir === 'DOESNT') out += K().xout(cs * 0.24, cs * 0.24, cs * 0.52, cs * 0.52, { seed: seed, sw: 2.8, stroke: ink });
    else out += K().marker('?', cs * 0.5, cs * 0.8, cs * 0.62, { anchor: 'middle', fill: ink, seed: seed });
    if (c >= 4) out += '<path d="M' + f(cs * 0.18) + ' ' + f(cs * 0.9) + 'H' + f(cs * 0.82) + '" stroke="' + TONER + '" stroke-width="1.6"/>';
    return '<g opacity="' + op + '">' + out + '</g>';
  }
  /** the hand-ruled lines under a grid of n by m squares */
  function ruling(n, m, cs) {
    var out = '', i;
    for (i = 0; i <= n; i++) out += K().line(i * cs + 1, 1, i * cs + 1 + (i % 3 - 1) * 0.8, m * cs + 1, { seed: 'rv' + i, sw: i % 4 === 0 ? 1.8 : 1.1, over: 1.5, wob: 0.7, stroke: '#3c3b37' });
    for (i = 0; i <= m; i++) out += K().line(1, i * cs + 1, n * cs + 1, i * cs + 1 + (i % 3 - 1) * 0.8, { seed: 'rh' + i, sw: i % 4 === 0 ? 1.8 : 1.1, over: 1.5, wob: 0.7, stroke: '#3c3b37' });
    return out;
  }
  /** a range as a scribbled bracket on a pencil line: the outer bracket is what it could be, the heavy bar what it
   *  likely is; the figure is lettered beside it. Wide when you know little, tight when you know it. */
  function bracketArt(rg, axisMax, conf, w, big) {
    var out = '', ht = big ? 40 : 26, y = big ? 26 : 17, ink = conf <= 1 ? PENCIL : TONER, mx = Math.max(axisMax || 0, rg.hi90 || 1, 1), seed = 'br' + rg.text + w,
        X = function (v) { return 6 + Math.max(0, Math.min(1, v / mx)) * (w - 12); }, a = X(rg.lo90), b = X(rg.hi90), s = big ? 9 : 6, dash = conf ? null : '3 3';
    out += K().line(4, y, w - 4, y, { seed: 'ax' + w, sw: 1, stroke: PENCIL, over: 0, wob: 0.4 });
    out += K().line(a, y - s, a, y + s, { seed: seed + 'a', sw: 2, stroke: ink, over: 0.5, dash: dash }) + K().line(a, y - s, a + 5, y - s - 1, { seed: seed + 'a1', sw: 2, stroke: ink, over: 0.5 }) + K().line(a, y + s, a + 5, y + s + 1, { seed: seed + 'a2', sw: 2, stroke: ink, over: 0.5 });
    out += K().line(b, y - s, b, y + s, { seed: seed + 'b', sw: 2, stroke: ink, over: 0.5, dash: dash }) + K().line(b, y - s, b - 5, y - s + 1, { seed: seed + 'b1', sw: 2, stroke: ink, over: 0.5 }) + K().line(b, y + s, b - 5, y + s - 1, { seed: seed + 'b2', sw: 2, stroke: ink, over: 0.5 });
    if (conf > 0 && num(rg.lo50) && num(rg.hi50)) out += K().line(X(rg.lo50), y, Math.max(X(rg.lo50) + 3, X(rg.hi50)), y, { seed: seed + 'm', sw: big ? 7 : 5, stroke: ink, over: 1, wob: 0.8 });
    if (rg.known) out += K().line(X(rg.lo90) - 2, y + s + 4, X(rg.hi90) + 2, y + s + 4, { seed: seed + 'k', sw: 1.6, over: 1, twice: true });
    return { svg: out, w: w, h: ht };
  }
  /** a hand-drawn chart for one sound: the signs seen as a line on graph paper, a marker arrow if it is moving */
  function chartArt(line, arrow, w, ht) {
    var out = '', i, pts = [], lo = Infinity, hi = -Infinity, k = K();
    for (i = 10; i < w; i += 12) out += '<path d="M' + i + ' 2V' + (ht - 2) + '" stroke="#5a7fa6" stroke-opacity=".3" stroke-width="1"/>';
    for (i = 8; i < ht; i += 12) out += '<path d="M2 ' + i + 'H' + (w - 30) + '" stroke="#5a7fa6" stroke-opacity=".3" stroke-width="1"/>';
    out += k.line(6, ht - 6, w - 34, ht - 6, { seed: 'cx', sw: 1.6, over: 1 }) + k.line(6, 4, 6, ht - 6, { seed: 'cy', sw: 1.6, over: 1 });
    (line || []).forEach(function (p) { if (num(p.v)) { lo = Math.min(lo, p.v); hi = Math.max(hi, p.v); } });
    if (lo === Infinity) { lo = -1; hi = 1; }
    if (hi - lo < 0.2) { hi += 0.1; lo -= 0.1; }
    (line || []).forEach(function (p, j, all) { pts.push([10 + (all.length > 1 ? j / (all.length - 1) : 0.5) * (w - 50), ht - 10 - (p.v - lo) / (hi - lo) * (ht - 20)]); });
    if (pts.length > 1) out += k.path(pts, { seed: 'cl' + w + pts.length, sw: 2.4, wob: 0.6 });
    pts.forEach(function (p) { out += '<rect x="' + f(p[0] - 2.5) + '" y="' + f(p[1] - 2.5) + '" width="5" height="5" fill="' + TONER + '"/>'; });
    if (arrow === 'UP') out += k.arrow(w - 26, ht - 8, w - 8, 6, { seed: 'au', sw: 3.4, head: 10 });
    else if (arrow === 'DOWN') out += k.arrow(w - 26, 8, w - 8, ht - 8, { seed: 'ad', sw: 3.4, head: 10 });
    return out;
  }
  /** a tally in gates of five: the ones inside your call in pen, the rest in pencil */
  function tallyArt(inside, total) {
    var out = '', i, x = 4, n = Math.min(60, total);
    for (i = 0; i < n; i++) {
      var g = i % 5, ink = i < inside ? TONER : PENCIL;
      if (g === 4) out += K().line(x - 30, 24, x - 2, 6, { seed: 'tg' + i, sw: 2.2, stroke: ink, over: 2 });
      else { out += K().line(x, 4, x + 1, 26, { seed: 'tl' + i, sw: 2.2, stroke: ink, over: 1 }); x += 7; }
      if (g === 4) x += 12;
    }
    return { svg: out, w: Math.max(40, x + 10) };
  }

  /* ---------------- the hub: the tab strip, DATES, the loose cards (spec 15 section 14.2) ---------------- */

  var HUB = ['shows', 'dates', 'know'];
  /** SB.UI.notebookTabs(current): the one tab strip across the top of every notebook page, the current tab marked.
   *  THE SHOWS goes to the list (route shows), DATES and WHAT YOU KNOW are this screen (route notebook, { tab }). */
  function notebookTabs(current) {
    return h('nav', { class: 'nb-tabs', role: 'tablist', aria: { label: L('hub.label') } }, HUB.map(function (id, i) {
      var on = id === current;
      return h('button', { type: 'button', role: 'tab', class: 'nb-tab pz-paper pz-hl' + (on ? ' is-on' : '') + (i % 2 ? ' is-alt' : ''),
        data: { tut: 'nb-tab', 'tut-ref': id, fk: 'nb-tab-' + id }, aria: { selected: on ? 'true' : 'false', label: L('hub.say.' + id) + (on ? ', ' + L('hub.here') : '') },
        on: { click: function () { if (id === 'shows') SB.UI.go('shows'); else SB.UI.go('notebook', { tab: id }); } } },
        h('span', { class: 'nb-tab-l', text: L('hub.tab.' + id) }));
    }));
  }

  var DATES_AT = 0, DATES_GAME = null;   // display memory: how many months from this one the DATES page is turned to (per game)
  function monthStart(day, off) {
    var t = SB.time.date(day), m = t.m - 1 + off, y = t.y + Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    return SB.time.dayOf(y, m + 1, 1);
  }
  /* the band at the top of a show's bill: the last that said yes, else the last pencilled in, else the band that asked */
  function headliner(s, sh) {
    var slots = (sh.bill && sh.bill.slots) || [], id = null, d;
    if (slots.length) id = slots[slots.length - 1].bandId;
    if (!id) { d = safe(function () { return SB.Card && SB.Card.draft ? SB.Card.draft(s, sh.id) : null; }, null); if (Array.isArray(d) && d.length) id = d[d.length - 1]; }
    if (!id && sh.requestId && s.requests && s.requests[sh.requestId]) id = s.requests[sh.requestId].bandId;
    return id && s.bands && s.bands[id] ? s.bands[id].name : '';
  }
  /* the shape of a day: this week's own page (shifts dropped, the phone turned off), every other week the day job's pattern */
  function dayShape(s, d) {
    var W = s.week || {}, wk = s.clock && num(s.clock.week) ? s.clock.week : 0, idx = d - wk * 7, cur = idx >= 0 && idx <= 6, shifts = W.shifts || [];
    return { off: cur ? (!shifts[idx] || (W.dropped || []).indexOf(idx) >= 0) : !shifts[SB.time.dow(d)], phoneOff: cur && (W.phoneOff || []).indexOf(idx) >= 0 };
  }
  function ringArt(w, ht, ink) {
    var pts = [], i, a;
    for (i = 0; i <= 26; i++) { a = -2.2 + i / 24 * Math.PI * 2; pts.push([w / 2 + Math.cos(a) * (w / 2 - 3) * (1 + (i % 5) * 0.012), ht / 2 + Math.sin(a) * (ht / 2 - 3)]); }
    return K().path(pts, { seed: 'ring', sw: 2.8, stroke: ink, wob: 0.7 });
  }

  /** SB.UI.notebookDates(): the DATES page, one month on a page, to read. -> { el, draw } (draw redraws it in place).
   *  Today circled, each show's night with its room and headliner (pressing it opens the show), a mark on each day a job
   *  is due (SB.Jobs.todo; late ones are written on today), work nights against days off, the nights the phone is off. */
  function datesPage() {
    var wrap = h('section', { class: 'nb-dates', aria: { label: L('dates.title') } });
    function arrow(t, say, off, dir) {
      return h('button', { type: 'button', class: 'nb-darrow pz-paper pz-hl', disabled: !!off, data: { fk: 'nb-month-' + (dir < 0 ? 'prev' : 'next') }, aria: { label: say },
                           on: { click: function () { DATES_AT += dir; draw(); } } }, h('span', { text: t }));
    }
    function cell(s, d, today, shows, due, late, ink) {
      var t = SB.time.date(d), past = d < today, isToday = d === today, shp = dayShape(s, d), kids = [], says = [L('dates.daySay', { date: SB.time.fmt(d, 'long') })], marks = [], shown;
      if (isToday) says.push(L('dates.sayToday'));
      kids.push(h('span', { class: 'nb-dnum', aria: { hidden: 'true' } }, [Kc().mk(String(t.d), 18, { say: false }),
        isToday ? h('span', { class: 'nb-dring' }, D().art(ringArt(46, 34, ink), 46, 34)) : null]));
      if (!past) {
        if (shows.length) marks.push(L('dates.showNight'));
        else { marks.push(L(shp.off ? 'dates.off' : 'dates.work')); says.push(L(shp.off ? 'dates.sayOff' : 'dates.sayWork')); }
        if (shp.phoneOff) { marks.push(L('dates.phoneOff')); says.push(L('dates.sayPhone')); }
        kids.push(h('span', { class: 'nb-dtags', data: { tut: shows.length ? null : 'dates-off' }, aria: { hidden: 'true' } }, marks.map(function (m, i) {
          return h('span', { class: 'nb-dtag' + (i === 0 && !shows.length && shp.off ? ' is-off' : '') + (m === L('dates.phoneOff') ? ' is-phone' : ''), text: m });
        })));
      }
      shows.forEach(function (sh) {
        var room = sh.roomId && s.rooms && s.rooms[sh.roomId] ? s.rooms[sh.roomId].name : L('dates.noRoom'), band = headliner(s, sh) || L('dates.noBand');
        kids.push(h('button', { type: 'button', class: 'nb-dshow pz-paper pz-hl' + (sh.status === 'PLAYED' ? ' is-played' : ''), data: { fk: 'nb-dshow-' + sh.id, tut: 'dates-show', 'tut-ref': sh.id },
                                aria: { label: SB.time.fmt(d, 'long') + ': ' + L('dates.showSay', { room: room, band: band }) },
                                on: { click: function () { SB.UI.go('show', { showId: sh.id }); } } }, [
          h('span', { class: 'nb-dshow-r', text: room }), h('span', { class: 'nb-dshow-b', text: band })]));
      });
      if (isToday && late.length) says.push(L('dates.sayLate', { list: late.join(', ') }));
      if (due.length) says.push(L('dates.sayDue', { list: due.join(', ') }));
      shown = (isToday ? late.map(function (x) { return { t: L('dates.late', { job: x }), late: true }; }) : []).concat(due.map(function (x) { return { t: x }; }));
      if (shown.length) kids.push(h('ul', { class: 'nb-ddue', data: { tut: 'dates-due' }, aria: { hidden: 'true' } }, shown.slice(0, 2).map(function (x) { return h('li', { class: x.late ? 'is-late' : '', text: x.t }); })
        .concat(shown.length > 2 ? [h('li', { class: 'nb-dmore', text: L('dates.more', { n: shown.length - 2 }) })] : [])));
      kids.push(h('span', { class: 'sb-vh', text: says.join(' ') }));
      return h('li', { class: 'nb-dday' + (past ? ' is-past' : '') + (isToday ? ' is-today' : '') + (shows.length ? ' is-show' : '') + (!past && shp.off && !shows.length ? ' is-off' : ''),
                       data: { day: String(d), tut: isToday ? 'dates-today' : null } }, kids);
    }
    function draw() {
      var s = game(), a = typeof document !== 'undefined' ? document.activeElement : null, fk = a && a.getAttribute ? a.getAttribute('data-fk') : null,
          today, first, next, lead, n, byDay = {}, dues = {}, late = [], i, k, sh, mlabel, ink, grid = [], any = false;
      SB.UI.clear(wrap);
      if (!s || !s.clock) { wrap.appendChild(h('p', { class: 'nb-pencil', text: L('dates.empty') })); return; }
      today = s.clock.day;
      if (DATES_GAME !== s) { DATES_GAME = s; DATES_AT = 0; }
      DATES_AT = Math.max(-3, Math.min(6, DATES_AT));
      first = monthStart(today, DATES_AT); next = monthStart(today, DATES_AT + 1); n = next - first; lead = SB.time.dow(first);
      for (k in (s.shows || {})) {
        sh = s.shows[k];
        if (!sh || sh.status === 'CANCELLED' || !num(sh.day) || sh.day < first || sh.day >= next) continue;
        (byDay[sh.day] = byDay[sh.day] || []).push(sh); any = true;
      }
      safe(function () {
        (SB.Jobs.todo(s) || []).forEach(function (g) {
          (g.jobs || []).forEach(function (j) {
            if (j.windowState === 'LATE') late.push(j.label);
            else if (num(j.due) && j.due >= today) { (dues[j.due] = dues[j.due] || []).push(j.label); if (j.due >= first && j.due < next) any = true; }
          });
        });
      }, null);
      ink = safe(function () { return Kc().cityInk(s, 0); }, TONER) || TONER;
      mlabel = SB.time.fmt(first, 'month') + ' ' + SB.time.year(first);
      wrap.appendChild(h('header', { class: 'nb-dhead' }, [
        arrow(L('dates.prev'), L('dates.prevSay', { month: SB.time.fmt(monthStart(today, DATES_AT - 1), 'month') }), DATES_AT <= -3, -1),
        h('h2', { class: 'nb-dmonth', aria: { label: mlabel } }, Kc().mk(up(mlabel), 34, { max: 420, say: false })),
        arrow(L('dates.next'), L('dates.nextSay', { month: SB.time.fmt(monthStart(today, DATES_AT + 1), 'month') }), DATES_AT >= 6, 1)
      ]));
      wrap.appendChild(h('ol', { class: 'nb-ddow', aria: { hidden: 'true' } }, String(L('dates.dow')).split(' ').map(function (x) { return h('li', { text: x }); })));
      for (i = 0; i < lead; i++) grid.push(h('li', { class: 'nb-dday is-blank', aria: { hidden: 'true' } }));
      for (i = 0; i < n; i++) grid.push(cell(s, first + i, today, byDay[first + i] || [], dues[first + i] || [], first + i === today ? late : [], ink));
      wrap.appendChild(h('ol', { class: 'nb-dgrid', data: { tut: 'dates-month' }, aria: { label: mlabel } }, grid));
      wrap.appendChild(h('p', { class: 'nb-pencil nb-dlegend', text: any ? L('dates.legend') : L('dates.empty') + ' ' + L('dates.legend') }));
      if (fk) { var el = safe(function () { return wrap.querySelector('[data-fk="' + fk + '"]'); }, null); if (el && el.focus) safe(function () { el.focus({ preventScroll: true }); }); }
    }
    draw();
    return { el: wrap, draw: draw };
  }

  /* a row's band or room, for its loose card */
  function looseOf(key) {
    var p = String(key || '').split(':'), fam = p[0];
    if ({ draw: 1, cross: 1, live: 1, rel: 1, promo: 1, honest: 1 }[fam] && p[1]) return { kind: 'band', id: p[1] };
    if ((fam === 'roomcap' || fam === 'roomfit' || fam === 'roomgen') && p[1]) return { kind: 'room', id: p[1] };
    return null;
  }
  function has(k) { return safe(function () { return SB.text.has('strings.' + k); }, false); }
  function bandCard(s, id) {
    var c = safe(function () { return SB.Bands.card(s, id); }, null), kids = [], g, stage, hist;
    if (!c) return null;
    g = has('genre.' + c.genre + '.name') ? SB.text.label('genre.' + c.genre + '.name') : String(c.genre || '').toLowerCase();
    stage = c.trust && c.trust.stage ? (has('stage.' + c.trust.stage) ? SB.text.label('stage.' + c.trust.stage) : String(c.trust.stage).toLowerCase()) : '';
    kids.push(h('p', { class: 'nb-cardkind', text: L('card.band') }));
    kids.push(h('h3', { class: 'nb-cardname', aria: { label: c.name } }, Kc().mk(up(c.name), 26, { max: 300, say: false })));
    kids.push(h('p', { class: 'nb-line', text: [g, c.home ? L('card.from', { home: c.home }) : '', c.years >= 2 ? L('card.years', { n: c.years }) : L(c.years === 1 ? 'card.year' : 'card.year1')].filter(Boolean).join(', ') + '.' }));
    if (stage && !c.own) kids.push(h('p', { class: 'nb-line', text: L('card.withYou', { stage: stage }) }));
    if (c.members && c.members.length) {
      kids.push(h('h4', { class: 'nb-sub', text: L('card.members') }));
      kids.push(h('ul', { class: 'nb-jobs' }, c.members.map(function (m) { return h('li', { text: m.name + (m.instrument ? ', ' + String(m.instrument).toLowerCase() : '') }); })));
    }
    kids.push(h('p', { class: 'nb-line', text: c.shows && c.shows.length ? L('card.played', { n: c.shows.length }) : L('card.playedNone') }));
    hist = (c.history || []).slice(-3);
    if (hist.length) {
      kids.push(h('h4', { class: 'nb-sub', text: L('card.history') }));
      kids.push(h('ul', { class: 'nb-jobs' }, hist.map(function (x) { return h('li', { text: x.text || '' }); })));
    }
    return h('section', { class: 'nb-loose pz-paper', role: 'group', aria: { label: L('card.band') + ': ' + c.name } }, kids);
  }
  function roomCard(s, id) {
    var c = safe(function () { return SB.Rooms.card(s, id); }, null), kids = [], facts, how, kind;
    if (!c) return null;
    kind = has('room.' + c.kind + '.name') ? SB.text.label('room.' + c.kind + '.name') : String(c.kind || '').toLowerCase();
    facts = typeof SB.UI.roomFacts === 'function' ? safe(function () { return SB.UI.roomFacts(c); }, []) : [];
    how = typeof SB.UI.roomHow === 'function' ? safe(function () { return SB.UI.roomHow(c); }, []) : [];
    kids.push(h('p', { class: 'nb-cardkind', text: L('card.room') }));
    kids.push(h('h3', { class: 'nb-cardname', aria: { label: c.name } }, Kc().mk(up(c.name), 26, { max: 300, say: false })));
    kids.push(h('p', { class: 'nb-line', text: kind.charAt(0).toUpperCase() + kind.slice(1) + '.' + (c.ownerName && !(facts && facts.length) ? ' ' + L('card.host', { name: c.ownerName }) : '') }));
    if (c.open === false) kids.push(h('p', { class: 'nb-line', text: L('card.closed') }));
    if (facts && facts.length) kids.push(h('ul', { class: 'nb-jobs' }, facts.map(function (t) { return h('li', { text: t }); })));
    kids.push(h('p', { class: 'nb-line', text: c.yours && c.yours.shows > 0 ? L('card.yours', { n: c.yours.shows }) : L('card.yoursNone') }));
    if (how && how.length) {
      kids.push(h('h4', { class: 'nb-sub', text: L('card.howIn') }));
      kids.push(h('ul', { class: 'nb-jobs' }, how.map(function (t) { return h('li', { text: t }); })));
    }
    return h('section', { class: 'nb-loose pz-paper is-room', role: 'group', aria: { label: L('card.room') + ': ' + c.name } }, kids);
  }
  function looseCard(key) {
    var o = looseOf(key), s = game();
    if (!o || !s) return null;
    return o.kind === 'band' ? (s.bands && s.bands[o.id] ? bandCard(s, o.id) : null) : (s.rooms && s.rooms[o.id] ? roomCard(s, o.id) : null);
  }

  SB.UI.notebookTabs = notebookTabs;
  SB.UI.notebookDates = datesPage;

  /* ---------------- the screen ---------------- */

  SB.UI.screen('notebook', {
    rail: 'notebook', title: 'ui.notebook.title', full: false,
    mount: function (root, params) {
      var page = params && PAGES.indexOf(params.page) >= 0 ? params.page : 'CROWDS', openKey = params && params.key ? params.key : null,
          s0 = game(), seed = s0 ? String(s0.seed || 'game') : 'none', wk = s0 && s0.clock ? s0.clock.week : 0,
          since = LOOKED[seed] !== undefined ? LOOKED[seed] : wk - 1, focusCell = null,
          hub = params && params.tab === 'dates' && !params.key && !params.page ? 'dates' : 'know',
          wrap = h('section', { class: 'nb nb-hub is-' + hub }), left = h('div', { class: 'nb-page nb-left' }), right = h('div', { class: 'nb-page nb-right', aria: { live: 'polite' } }),
          tabs = h('nav', { class: 'nb-ptabs', aria: { label: L('pages') } }), dates;
      root.appendChild(wrap);
      wrap.appendChild(h('h1', { class: 'cb-sr', text: hub === 'dates' ? L('dates.title') : L('title') }));
      wrap.appendChild(notebookTabs(hub));
      /* DATES: the month on one page, to read */
      if (hub === 'dates') {
        dates = datesPage();
        wrap.appendChild(dates.el);
        if (SB.Finish && SB.Finish.scrollbar) safe(function () { SB.Finish.scrollbar(dates.el); });
        return { update: function () { dates.draw(); }, unmount: function () {} };
      }
      LOOKED[seed] = wk;
      /* WHAT YOU KNOW: the page list as a second, smaller row of tabs, then the spread */
      wrap.appendChild(tabs);
      wrap.appendChild(h('div', { class: 'nb-spread' }, [left, h('div', { class: 'nb-gutter', aria: { hidden: 'true' } }), right]));
      function F0(el) { if (SB.Finish && SB.Finish.scrollbar) safe(function () { SB.Finish.scrollbar(el); }); }

      function isNew(seen) { return num(seen) && seen > since; }
      function pageOf(p) { return safe(function () { return SB.Notebook.pages(game(), p); }, null); }
      function pageNew(p) {
        var pg;
        if (p === 'MOVING') return safe(function () { return SB.Trends.signs(game()).some(function (x) { return (x.signs || []).some(function (sg) { return isNew(sg.week); }); }); }, false);
        if (p === 'LIST' || p === 'CHAPTERS') return false;
        pg = pageOf(p);
        return !!(pg && pg.rows.some(function (r) { return r.conf > 0 && isNew(r.seen); }));
      }
      function pick(p) { page = p; openKey = null; focusCell = null; render('pick'); keepTab(); }
      function keepTab() { var el = safe(function () { return tabs.querySelector('[data-page="' + page + '"]'); }, null); if (el && el.focus) safe(function () { el.focus(); }); }

      /* index tabs cut into the page edge */
      function paintTabs() {
        SB.UI.clear(tabs);
        TAB_PAGES.concat(TAB_PAGES.indexOf(page) < 0 ? [page] : []).forEach(function (p, i) {
          var on = p === page, nw = !on && pageNew(p), name = pageName(p);
          /* the book opens small: a page with nothing in it yet has no tab until it has something (the page you are on stays) */
          if (!on && DATA_PAGES.indexOf(p) >= 0) {
            var pgx = pageOf(p);
            if ((!pgx || (!pgx.rows.length && !(pgx.grid && anyKnown(pgx.grid)))) && !(p === 'PEOPLE' && offerList().length)) return;
          }
          tabs.appendChild(h('button', { type: 'button', class: 'nb-ptab pz-paper pz-hl' + (on ? ' is-on' : '') + (nw ? ' is-new' : '') + (i % 2 ? ' is-alt' : ''), data: { page: p },
            aria: { pressed: on ? 'true' : 'false', label: L('tabSay', { page: name }) + (nw ? ', ' + L('newSince') : '') },
            on: { click: function () { pick(p); },
                  keydown: function (e) {
                    var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0);
                    if (!d) return;
                    e.preventDefault(); pick(TAB_PAGES[(Math.max(0, TAB_PAGES.indexOf(page)) + d + TAB_PAGES.length) % TAB_PAGES.length]);
                  } } }, h('span', { class: 'nb-ptab-l', text: name })));
        });
      }

      /* the hero stamps on when it is new: the first time the book opens, or when a different thing is read (never on a plain redraw) */
      var heroKey = null, firstDraw = true;
      function stampHero() {
        var F = SB.Finish, el = safe(function () { return wrap.querySelector('.nb-hero, .nb-ptitle.is-hero'); }, null), k;
        if (!F || !el) { heroKey = null; return; }
        k = (el.getAttribute('data-key') || 'title') + ':' + page;
        if (k === heroKey) return;
        heroKey = k;
        F.move(el, 'stamp', { delay: firstDraw ? 220 : 0, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5, el: el } });
      }

      /* the right page: the entry you are reading */
      var SCRAP = { CROWDS: 'crowd-02', BANDS: 'singer-03', ROOMS: 'amp-02', NIGHTS: 'crowd-04', HEAR: 'mic-01', DOOR: 'boots-01', TOWNS: 'stand-04',
                    MOVING: 'line-01', PEOPLE: 'crowd-03', HOW: 'guitar-02', LIST: 'back-02', CHAPTERS: 'drums-02' },
          PAPERS = ['canary', 'pink', 'blue', 'goldenrod'];   // the copy stock the photos are run on
      /* a pasted-in scrap: a copied photo taped down, and a typed strip beside it */
      function scrapBlock(big) {
        var id = SCRAP[page] || 'crowd-01', kit = SB.UI.Kit, frame = /^(crowd|stand)/.test(id), els = [];
        if (!kit || !kit.photo) return null;
        safe(function () {
          els.push(kit.photo({ id: id, w: big ? 250 : (frame ? 150 : 130), h: big ? 190 : (frame ? 108 : 150), paper: PAPERS[PAGES.indexOf(page) % PAPERS.length], cut: !frame, tape: ['tr'], seed: 'nb' + page }));
          els.push(h('p', { class: 'nb-scraptext', text: L('scrap.' + page) }));
        });
        return els.length ? h('div', { class: 'nb-pasted' + (big ? ' is-big' : '') }, els) : null;
      }
      /* the entry the right page opens on when nothing was picked: the newest, then the surest */
      function bestKey(pg) {
        var best = null, bs = -1, seen = function (k, r) { return num(r && r.seen) ? r.seen : safe(function () { return SB.Notebook.range(game(), k).seen; }, 0) || 0; };
        function eat(k, conf, sn) { if (!k || !(conf > 0)) return; var sc = (num(sn) ? sn : 0) * 10 + conf; if (sc > bs) { bs = sc; best = k; } }
        if (!pg) return null;
        if (pg.grid) pg.grid.cells.forEach(function (row) { row.forEach(function (c) { if (c.key) eat(c.key, c.conf, seen(c.key)); }); });
        (pg.rows || []).forEach(function (r) { eat(r.key, r.conf, seen(r.key, r)); });
        return best;
      }

      function showEntry(key) {
        var s = game(), e = null, kids = [], rg;
        openKey = key;
        SB.UI.clear(right);
        safe(function () { left.querySelectorAll('.is-open').forEach(function (x) { x.classList.remove('is-open'); }); });
        safe(function () { var el = left.querySelector('[data-key="' + String(key).replace(/"/g, '') + '"]'); if (el) el.classList.add('is-open'); });
        if (!key) { right.appendChild(h('p', { class: 'nb-pencil nb-pick', text: L('scrapOpen') })); var sb = scrapBlock(true); if (sb) right.appendChild(sb); stampHero(); return; }
        e = safe(function () { return SB.Notebook.entry(s, key); }, null);
        /* a band's or a room's row: its card, as a loose page laid in the book over the entry */
        var loose = looseCard(key);
        if (loose) right.appendChild(loose);
        if (!e) { if (!loose) right.appendChild(h('p', { class: 'nb-pencil', text: L('empty.' + page) })); return; }
        /* the hero: what you learned, pulled out of the page as a big torn note and stamped on at an angle */
        kids.push(h('div', { class: 'nb-hero pz-paper', data: { key: String(key) } }, [
          h('h2', { class: 'nb-etitle', aria: { label: e.title || '' } }, bigTitle(e.title, 50, 360)),
          e.contested ? h('p', { class: 'nb-scrawl' }, Kc().hand(L('contested'), 17, { stroke: TONER })) : null,
          e.finding ? h('p', { class: 'nb-finding' + confCls(e.conf), text: liveText(key, e.dir, e.conf, e.finding) }) : null
        ]));
        rg = e.range;
        if (rg && num(rg.lo90) && num(rg.hi90)) {
          var br = bracketArt(rg, rg.hi90 * 1.25, e.conf, 300, true);
          kids.push(h('div', { class: 'nb-bigrange', role: 'img', aria: { label: rg.text + (confName(e.conf) ? ', ' + confName(e.conf) : '') } }, [
            D().art(br.svg, br.w, br.h), D().art(D().marker(rg.text, 4, 30, 22, { seed: 'bt' + key, maxWidth: 140 }), 150, 40)]));
        }
        if (confName(e.conf)) kids.push(h('p', { class: 'nb-conf' + confCls(e.conf), text: confName(e.conf) }));
        if (e.evidence && e.evidence.length) {
          kids.push(h('h3', { class: 'nb-sub', text: L('evidence') }));
          kids.push(h('ul', { class: 'nb-evidence' }, e.evidence.map(function (x) {
            return h('li', null, [num(x.week) ? h('span', { class: 'nb-wk', text: L('week', { n: x.week + 1 }) }) : null, h('span', { text: x.text || '' })]);
          })));
        }
        if (e.related && e.related.length) {
          kids.push(h('h3', { class: 'nb-sub', text: L('related') }));
          kids.push(h('div', { class: 'nb-related' }, e.related.map(function (k) {
            var t = safe(function () { return SB.Notebook.entry(s, k).title || k; }, k);
            return h('button', { type: 'button', class: 'nb-open pz-hl', aria: { label: t }, on: { click: function () { showEntry(k); } } }, Kc().strip(String(t).slice(0, 34)));
          })));
        }
        right.appendChild(h('article', { class: 'nb-entry' }, kids));
        var sb2 = scrapBlock(false); if (sb2) right.appendChild(sb2);
        stampHero();
      }

      /* a hand-ruled grid of squares (CROWDS, NIGHTS, HEAR); arrows move between squares, Enter reads one */
      function gridView(grid, cs, lw) {
        var n = grid.colLabels.length, m = grid.rowsLabels.length, cells = [], btns = [], el, start = null, i, j;
        cs = Math.max(20, Math.min(cs, Math.floor((400 - lw) / n)));   /* the left page holds about 400p of grid: the squares give way, never the page's width */
        var hh = 78;
        if (document.documentElement.classList.contains('sb-small')) { cs = Math.max(cs, 40); hh = 130; }   /* a phone sideways: bigger squares, taller column heads; the page scrolls */
        el = h('div', { class: 'nb-grid', role: 'grid', aria: { label: pageName(page) },
                         style: { gridTemplateColumns: pu(lw) + ' repeat(' + n + ', ' + pu(cs) + ')', gridTemplateRows: pu(hh) + ' repeat(' + m + ', ' + pu(cs) + ')' } });
        el.appendChild(h('span', { class: 'nb-gcorner', aria: { hidden: 'true' } }));
        grid.colLabels.forEach(function (c) { el.appendChild(h('span', { class: 'nb-colh', role: 'columnheader', text: c })); });
        for (i = 0; i < m; i++) {
          el.appendChild(h('span', { class: 'nb-rowh', role: 'rowheader', text: grid.rowsLabels[i] }));
          for (j = 0; j < n; j++) {
            var cell = grid.cells[i][j], nw = cell.key && cell.conf > 0 && isNew(safe(function () { return SB.Notebook.range(game(), cell.key).seen; }, null)),
                word = !cell.key ? L('marks.SELF') : (!cell.conf ? L('marks.NONE') : L('marks.' + (cell.dir === 'WORKS' || cell.dir === 'DOESNT' ? cell.dir : 'DEPENDS'))), b;
            if (!cell.key) { el.appendChild(h('span', { class: 'nb-cell is-self', role: 'gridcell', aria: { label: word } }, D().art(cellMark(cell, cs, false), cs, cs))); continue; }
            b = h('button', { type: 'button', class: 'nb-cell pz-hl' + (cell.key === openKey ? ' is-open' : ''), role: 'gridcell', tabindex: '-1', data: { key: cell.key, r: i, c: j },
              aria: { label: L('cellLabel', { a: grid.rowsLabels[i], b: grid.colLabels[j] }) + ', ' + word + (cell.conf ? ', ' + confName(cell.conf) : '') + (nw ? ', ' + L('newSince') : '') },
              on: { click: (function (k, r, c) { return function () { focusCell = [r, c]; showEntry(k); }; })(cell.key, i, j), keydown: gridKey } },
              D().art(cellMark(cell, cs, nw), cs, cs));
            el.appendChild(b);
            btns.push(b);
            cells.push([i, j, b]);
            if (!start && (cell.key === openKey || (focusCell && focusCell[0] === i && focusCell[1] === j))) start = b;
          }
        }
        (start || btns[0] || { setAttribute: function () {} }).setAttribute('tabindex', '0');
        function at(r, c) { var x = null; cells.forEach(function (q) { if (q[0] === r && q[1] === c) x = q[2]; }); return x; }
        function gridKey(e) {
          var r = Number(this.getAttribute('data-r')), c = Number(this.getAttribute('data-c')), dr = 0, dc = 0, nx = null, k = 0;
          if (e.key === 'ArrowUp') dr = -1; else if (e.key === 'ArrowDown') dr = 1; else if (e.key === 'ArrowLeft') dc = -1; else if (e.key === 'ArrowRight') dc = 1; else return;
          e.preventDefault();
          while (!nx && k < Math.max(n, m)) { k += 1; r = (r + dr + m) % m; c = (c + dc + n) % n; nx = at(r, c); }
          if (!nx) return;
          btns.forEach(function (b) { b.setAttribute('tabindex', '-1'); });
          nx.setAttribute('tabindex', '0'); focusCell = [r, c];
          try { nx.focus(); } catch (x) { /* fine */ }
        }
        var wrapG = h('div', { class: 'nb-gridwrap' }, [h('span', { class: 'nb-ruling', aria: { hidden: 'true' }, style: { left: pu(lw), top: pu(hh) } }, D().art(ruling(n, m, cs), n * cs + 3, m * cs + 3)), el]);
        return wrapG;
      }

      /* margin notes: one ruled line per thing known; its name on a label strip opens it */
      function rowsView(rows) {
        var s = game(), axis = {};
        rows = rows.slice().sort(function (a, b) { return (b.conf || 0) - (a.conf || 0); });
        rows.forEach(function (r) { var fm = famOf(r.key); if (r.range && num(r.range.hi90)) axis[fm] = Math.max(axis[fm] || 0, r.range.hi90 * 1.15); });
        return h('ul', { class: 'nb-notes' }, rows.map(function (r) {
          var ago = weeksAgo(s, r.seen), nw = r.conf > 0 && isNew(r.seen), br = r.range ? bracketArt(r.range, axis[famOf(r.key)], r.conf, 132, false) : null;
          return h('li', { class: 'nb-note' + confCls(r.conf) + (nw ? ' is-new' : '') }, [
            h('button', { type: 'button', class: 'nb-open pz-hl' + (r.key === openKey ? ' is-open' : ''), data: { key: r.key },
              aria: { label: (r.label || '') + (r.range ? ', ' + r.range.text : '') + ', ' + confName(r.conf) + (nw ? ', ' + L('newSince') : '') },
              on: { click: function () { showEntry(r.key); } } }, Kc().strip(String(r.label || '').slice(0, 40))),
            br ? h('span', { class: 'nb-range', aria: { hidden: 'true' } }, [D().art(br.svg, br.w, br.h), h('span', { class: 'nb-fig', text: r.range.text })]) : null,
            r.text && !br ? h('span', { class: 'nb-line', text: liveText(r.key, r.dir, r.conf, r.text) }) : null,
            (ago !== null && ago >= 8) ? h('span', { class: 'nb-stale', text: L('stale', { n: Math.max(1, Math.round(ago / 4.3)) }) }) : null
          ]);
        }));
      }

      /* everyone who made an offer, the open ones first: [{ personId, name, kind, line, state: 'OPEN' | 'TAKEN' | 'DONE', showId }] */
      function offerList() {
        var s = game(), out = [], seen = {};
        if (!s || !SB.People || typeof SB.People.offers !== 'function') return out;
        function add(o) { if (o && o.personId && !seen[o.personId]) { seen[o.personId] = 1; out.push(o); } }
        safe(function () { (SB.People.offers(s) || []).forEach(add); }, null);
        safe(function () {
          Object.keys(s.shows || {}).forEach(function (id) {
            (SB.People.offers(s, id) || []).filter(function (o) { return o.state === 'TAKEN'; }).forEach(add);
          });
        }, null);
        safe(function () {
          Object.keys(s.people || {}).sort().forEach(function (id) {
            var p = s.people[id], o = p && p.offer;
            if (o && o.state === 'DONE' && !seen[id]) add({ personId: id, name: SB.People.card(s, id).name, kind: o.kind, line: '', state: 'DONE', showId: o.showId || null });
          });
        }, null);
        return out;
      }
      function kindWords(kind) {
        var p = 'favour.' + kind;
        return SB.text.has('strings.' + p) ? SB.text.label(p) : L('offers.kind.' + kind);
      }
      function offerStands(o) {
        var s = game(), sh = o.showId && s.shows ? s.shows[o.showId] : null, room = sh && sh.roomId && s.rooms && s.rooms[sh.roomId] ? s.rooms[sh.roomId].name : '', night;
        if (o.state === 'DONE') return L('offers.done');
        if (o.state !== 'TAKEN') return L('offers.open');
        if (!sh || typeof sh.day !== 'number') return L('offers.onShowBare');
        night = SB.time.fmt(sh.day, 'dow') + ' the ' + SB.text.ordinal(SB.time.date(sh.day).d);
        return room ? L('offers.onShow', { night: night, room: room }) : L('offers.onShowNoRoom', { night: night });
      }
      /* WHO OFFERED WHAT: one entry a person in the notebook's own hand; no buttons (an offer is taken up on a show's page) */
      function offersView(list) {
        var s = game(), due = safe(function () { return SB.People.paybackDue ? SB.People.paybackDue(s) || [] : []; }, []), owes = {};
        due.forEach(function (d) { owes[d.personId] = true; });
        return h('section', { class: 'nb-offers', aria: { label: L('offers.title') } }, [
          h('h3', { class: 'nb-sub', text: L('offers.title') }),
          list.length ? h('ul', { class: 'nb-offered' }, list.map(function (o) {
            var c = safe(function () { return SB.People.card(s, o.personId); }, null), owed = c && c.owed && c.owed.text ? c.owed.text : '';
            return h('li', { class: 'nb-offer is-' + String(o.state).toLowerCase(), data: { person: o.personId } }, [
              h('p', { class: 'nb-who', text: o.name }),
              h('p', { class: 'nb-what', text: kindWords(o.kind) }),
              o.line ? h('p', { class: 'nb-said', text: '"' + o.line + '"' }) : null,
              h('p', { class: 'nb-pencil nb-where', text: offerStands(o) }),
              owed ? h('p', { class: 'nb-pencil nb-owed', text: owed }) : null,
              owes[o.personId] ? h('p', { class: 'nb-pencil nb-asked', text: L('offers.asked', { name: o.name }) }) : null
            ]);
          })) : h('p', { class: 'nb-pencil nb-empty', text: L('offers.none') })
        ]);
      }

      function emptyNote(p) { return h('p', { class: 'nb-pencil nb-empty', text: L('empty.' + p) }); }

      function movingView() {
        var list = safe(function () { return SB.Trends.signs(game()) || []; }, []);
        list = list.filter(function (x) { return x.conf > 0 || (x.signs && x.signs.length) || (x.line && x.line.length); });
        if (!list.length) return emptyNote('MOVING');
        return h('ul', { class: 'nb-charts' }, list.map(function (x) {
          var gname = SB.text.label('genre.' + x.genre + '.name'), nw = (x.signs || []).some(function (sg) { return isNew(sg.week); });
          return h('li', { class: 'nb-chart' + confCls(x.conf) + (nw ? ' is-new' : '') }, [
            h('div', { class: 'nb-charthead' }, [Kc().mk(String(gname).toUpperCase(), 17, { max: 200 }), h('span', { class: 'nb-conf' + confCls(x.conf), text: confName(x.conf) })]),
            h('div', { role: 'img', aria: { label: gname + (x.arrow === 'UP' ? ', up' : (x.arrow === 'DOWN' ? ', down' : '')) } }, D().art(chartArt(x.line, x.arrow, 210, 62), 210, 62)),
            (x.signs && x.signs.length) ? h('ul', { class: 'nb-signs', aria: { label: L('sign') } }, x.signs.slice(-3).map(function (sg) { return h('li', { class: isNew(sg.week) ? 'is-new' : '', text: sg.text || '' }); })) : h('p', { class: 'nb-pencil', text: L('noSigns') })
          ]);
        }));
      }

      /* every lesson shown at least once, by the step of booking it belongs to */
      function learnedView() {
        var s = game(), I = SB.Content && SB.Content.irl, list = SB.IRL && SB.IRL.learned ? safe(function () { return SB.IRL.learned(s) || []; }, []) : [],
            order = (I && I.steps) || ['DATE', 'ROOM', 'DEAL', 'BILL', 'CREW', 'ANNOUNCE', 'NIGHT', 'SETTLE'], by = {}, kids = [h('h3', { class: 'nb-sub', text: L('learned') })];
        function lineOf(key) {
          var i = key.indexOf(':'), kind = key.slice(0, i), id = key.slice(i + 1), c = SB.Content;
          if (kind === 'cause') return I && I.cause && I.cause[id] ? I.cause[id].line : '';
          if (kind === 'settle') return I && I.settle && I.settle[id] ? I.settle[id].line : '';
          if (kind === 'job') return c && c.jobs && c.jobs[id] ? c.jobs[id].why : '';
          return '';
        }
        list.forEach(function (x) { var t = lineOf(x.key); if (t) (by[x.step] = by[x.step] || []).push(t); });
        if (!Object.keys(by).length) { kids.push(h('p', { class: 'nb-pencil', text: L('learnedNone') })); return h('div', { class: 'nb-learned' }, kids); }
        order.forEach(function (st) {
          if (!by[st]) return;
          kids.push(h('h4', { class: 'nb-step', text: (I && I.stepLabel && I.stepLabel[st]) || st }));
          kids.push(h('ul', { class: 'nb-jobs nb-learned-list' }, by[st].map(function (t) { return h('li', { text: t }); })));
        });
        return h('div', { class: 'nb-learned' }, kids);
      }

      function howView() {
        var s = game(), out = [], done = {}, types = [], tally = null, pg = pageOf('HOW') || { rows: [] }, t;
        if (pg.rows.length) out.push(rowsView(pg.rows));
        Object.keys(s.jobs || {}).forEach(function (id) { var j = s.jobs[id]; if (j && j.status === 'DONE' && !done[j.type]) { done[j.type] = 1; types.push(j.type); } });
        if (types.length) {
          out.push(h('h3', { class: 'nb-sub', text: L('jobsDone') }));
          out.push(h('ul', { class: 'nb-jobs' }, types.map(function (ty) {
            return h('li', null, [h('b', { text: SB.text.label('jobs.' + ty + '.label') }), ' ', SB.text.label('jobs.' + ty + '.why')]);
          })));
        }
        /* the lessons moved to the manila folder's CHEAT SHEETS (js/ui/screens/files.js, user 2026-11-22) */
        void learnedView;
        tally = safe(function () { return SB.Notebook.tally(s); }, null);
        if (tally && tally.shows > 0) {
          t = tallyArt(tally.inside, tally.shows);
          out.push(h('h3', { class: 'nb-sub', text: L('callTally') }));
          out.push(h('div', { class: 'nb-tally', role: 'img', aria: { label: L('tallyLine', { inside: tally.inside, shows: tally.shows }) } }, [
            D().art(t.svg, t.w, 32), D().art(D().marker(tally.inside + '/' + tally.shows, 4, 28, 22, { seed: 'tly' }), 90, 36)]));
          out.push(h('p', { class: 'nb-line', text: L('tallyLine', { inside: tally.inside, shows: tally.shows }) }));
          if (num(tally.widthNow) && num(tally.widthThen) && tally.widthThen > 0) out.push(h('p', { class: 'nb-pencil', text: L('tallyWidth', { now: tally.widthNow, then: tally.widthThen }) }));
        }
        if (!out.length) return emptyNote('HOW');
        return h('div', null, out);
      }

      function listView() {
        var s = game(), list = safe(function () { return SB.Harm.list(s) || []; }, []), cur = safe(function () { return SB.Harm.current(s); }, null), out = [],
            add = SB.UI.parts && SB.UI.parts.listDialog, heads = '', i;
        if (cur) {
          for (i = 0; i < Math.min(12, cur.asksLeft || 0); i++) heads += D().head(10 + i * 16, 26, 22, { mode: 'open' });
          out.push(h('section', { class: 'nb-matter pz-paper', role: 'group', aria: { label: L('openMatter') } }, [
            h('p', { class: 'nb-mattertop' }, [D().art(D().bang(4, 26, 24), 40, 30), Kc().mk(String(L('openMatter')).toUpperCase(), 15, { max: 300 })]),
            h('p', { class: 'nb-finding nb-c3', text: cur.weightText || '' }),
            cur.personName ? h('p', { class: 'nb-who', text: cur.personName + (cur.bandName ? ' / ' + cur.bandName : '') }) : null,
            cur.sourceText ? h('p', { class: 'nb-pencil', text: L('openFrom') + ': ' + cur.sourceText }) : null,
            heads ? h('div', { class: 'nb-asks', role: 'img', aria: { label: L('asksLeft', { n: cur.asksLeft }) } }, [D().art(heads, Math.min(12, cur.asksLeft) * 16 + 14, 30), h('span', { class: 'nb-pencil', text: L('asksLeft', { n: cur.asksLeft }) })]) : null,
            Kc().tabsRow((cur.options || []).map(function (o) {
              return { label: o.label || SB.text.label('harmAct.' + o.k + '.name'), cost: (o.costs || []).map(Kc().chipText).join(', '), disabled: o.enabled === false, why: o.why,
                       on: function () { SB.UI.act(function (st) { return SB.Harm.act(st, o.k, {}); }); render(); } };
            })),
            h('ul', { class: 'nb-says' }, (cur.options || []).map(function (o) { return h('li', { class: 'nb-pencil', text: (o.label || SB.text.label('harmAct.' + o.k + '.name')) + ': ' + SB.text.label('harmAct.' + o.k + '.says') }); }))
          ]));
        }
        if (!list.length) out.push(emptyNote('LIST'));
        else out.push(h('ul', { class: 'nb-scraps' }, list.map(function (x, i) {
          return h('li', { class: 'nb-scrap pz-paper', style: { '--r': ((i % 3) - 1) * 1.4 + 'deg' } }, [
            h('p', { class: 'nb-scrapname', aria: { label: x.name } }, Kc().mk(String(x.name || '').toUpperCase(), 18, { max: 260, say: false })),
            x.wasIn && x.wasIn.length ? h('p', { class: 'nb-pencil', text: L('listWas') + ' ' + x.wasIn.join(', ') }) : null,
            h('p', { class: 'nb-line', text: SB.text.label('listCondition.' + x.condition) + ' / ' + L('listSince', { n: (x.since || 0) + 1 }) }),
            x.why ? h('p', { class: 'nb-line nb-why', text: x.why }) : null,
            x.conditionMet ? h('span', { class: 'nb-met', role: 'img', aria: { label: L('listMet') } }, D().art(D().stamp(L('listMet'), 4, 4, 14, { rot: -6 }), D().stampW(L('listMet'), 14) + 12, 38)) : null,
            Kc().tab({ label: L('listRemove'), say: L('listRemoveSay', { name: x.name }), hot: !!x.conditionMet, on: function () { SB.UI.act(function (st) { return SB.Harm.remove(st, x.personId); }); render(); } })
          ]);
        })));
        if (typeof add === 'function') out.push(h('button', { type: 'button', class: 'nb-open nb-add pz-hl', aria: { label: L('listAdd') },
          on: { click: function () { var close = function () {}; close = SB.UI.card(add({ onDone: function () { close(); render(); } }), {}); } } }, Kc().strip(L('listAdd'))));
        return h('div', null, out);
      }

      function anyKnown(grid) { return grid.cells.some(function (row) { return row.some(function (c) { return c.key && c.conf > 0; }); }); }

      function render(how) {
        var s = game(), pg = null, kids = [], name = pageName(page), offs = [];
        paintTabs();
        SB.UI.clear(left);
        if (!s) { left.appendChild(emptyNote(page)); return; }
        /* the page title is the hero only while nothing on the page is known yet; once there is an entry, the entry is */
        if (page === 'CHAPTERS') kids.push(SB.UI.story && SB.UI.story.chapters ? SB.UI.story.chapters(s) : emptyNote(page));
        else if (page === 'MOVING') kids.push(movingView());
        else if (page === 'HOW') kids.push(howView());
        else if (page === 'LIST') kids.push(listView());
        else {
          pg = pageOf(page);
          /* PEOPLE: who offered what, above what the engine's page lists */
          if (page === 'PEOPLE') offs = offerList();
          if (page === 'PEOPLE') kids.push(offersView(offs));
          if ((!pg || (!pg.rows.length && !(pg.grid && anyKnown(pg.grid)))) && !(page === 'PEOPLE' && !offs.length)) kids.push(emptyNote(page));
          if (pg) {
            if (pg.grid && page === 'CROWDS' && pg.grid.colLabels.length === SB.Enums.GENRES.length) {
              pg.grid.colLabels = SB.Enums.GENRES.map(function (g) { return SB.text.label('genre.' + g + '.name'); });
              pg.grid.rowsLabels = pg.grid.colLabels.slice();
            }
            /* the big crowds grid opens small: only once the rung brings it out, and only when something in it is known; the empty
             * pairs are one line with their count, never a hundred "nothing yet" buttons */
            var bigGrid = !!(pg.grid && pg.grid.colLabels.length > 7), gridOn = !!pg.grid, unseenN = 0;
            if (bigGrid) {
              gridOn = anyKnown(pg.grid) && safe(function () { return !SB.Rungs || SB.Rungs.shows(game(), 'notebookGrid'); }, true);
              pg.grid.cells.forEach(function (row) { row.forEach(function (c) { if (c.key && !c.conf) unseenN++; }); });
            }
            if (pg.grid && gridOn) kids.push(gridView(pg.grid, pg.grid.colLabels.length > 7 ? 28 : 40, page === 'HEAR' ? 110 : (pg.grid.colLabels.length > 7 ? 88 : 100)));
            if (bigGrid && unseenN > 0) kids.push(h('p', { class: 'nb-line nb-unseen', text: L('unseen', { n: unseenN }) }));
            /* the squares open their own entries; what else the page holds (causes, notes) stays as margin notes */
            var inGrid = {}, rest;
            if (pg.grid && gridOn) pg.grid.cells.forEach(function (row) { row.forEach(function (c) { if (c.key) inGrid[c.key] = 1; }); });
            rest = pg.rows.filter(function (r) { return !inGrid[r.key]; });
            if (rest.length) kids.push(rowsView(rest));
          }
        }
        showTitle = !(openKey || bestKey(pg));
        kids.unshift(showTitle ? h('h2', { class: 'nb-ptitle is-hero', aria: { label: name } }, bigTitle(name, 84, 400))
                               : h('h2', { class: 'nb-ptitle', aria: { label: name } }, Kc().mk(up(name), 20, { max: 300, say: false })));
        kids.forEach(function (k) { if (k) left.appendChild(k); });
        showEntry(openKey || bestKey(pg));
        moves(how);
      }

      var showTitle = false, animKey = null;
      /* the moves (js/ui/finish.js): a new page tears across, the notes slap down one after another when the page is new */
      function moves(how) {
        var F = SB.Finish, rows, key = page + ':' + left.querySelectorAll('.nb-notes > li, .nb-scraps > li, .nb-charts > li, .nb-cell').length;
        if (!F) return;
        if (how === 'pick') { F.move(left, 'wipe'); F.move(right, 'wipe'); }
        if (key !== animKey) {
          rows = Array.prototype.slice.call(left.querySelectorAll('.nb-notes > li, .nb-scraps > li, .nb-charts > li, .nb-matter'));
          F.stagger(rows, firstDraw ? 3 : 0);
          rows.forEach(function (li) { li.classList.add('mv-slap'); });
        }
        animKey = key; firstDraw = false;
      }

      F0(left); F0(right);
      render('mount');
      return { update: function () { render(); }, unmount: function () {} };
    }
  });
})(SB);
