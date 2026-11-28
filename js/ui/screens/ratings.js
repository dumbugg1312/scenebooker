/* Scene Booker — ui/screens/ratings.js
 * The rating screens after the settle (design/spec/15-show-flow.md section 10). Full screen, opened with { showId }.
 * Six screens, one at a time, built by SB.Ratings.build (js/engine/show/ratings.js) from show.result only:
 *   NIGHT   the heads counting up beside the usual and your guess, the verdict stamp landing, the money line
 *   BOOKED  THE BILL, THE WORD, THE ROOM, THE DOOR, THE MONEY: marks out of five stamped on one by one
 *   RIGHT   one strip per cause that helped: what you did and what it was worth; luck and what you couldn't know apart
 *   WORK    one strip per cause that hurt, with WHAT WOULD HAVE CHANGED IT; what you couldn't have known apart
 *   BANDS   each band's sticker: pull before and after, how they are with you and why, the rub
 *   YOU     bars that slide from before to after: name, word in town, regulars, followers, the vibe, stress, cash
 * A big press goes on (data-tut rate-next); a small skip shows once a show has been played before. The moves are the
 * shared ones (SB.Finish: stamp, slap, countUp), staggered; a press while they play shows the screen finished. After the
 * last screen: the feed for that show (SB.UI.go('feed', { showId, after: true })). Looks: css/flow-ratings.css (rt-).
 * Holds no game rule and changes no state.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.ratings = {
    title: 'How the show went',
    kicker: 'After the show',
    count: '{i} of {n}',
    next: 'GO ON',
    last: 'OPEN THE FEED',
    nextSay: 'Go on to {t}',
    lastSay: 'Open the feed and see what people posted about the show',
    skip: 'SKIP TO THE FEED',
    none: 'This show hasn’t been played yet, so there’s nothing to rate.',
    toDesk: 'BACK TO THE DESK',
    screen: { NIGHT: 'The night', BOOKED: 'How you booked it', RIGHT: 'What went right', WORK: 'What needs work', BANDS: 'The bands', YOU: 'You' },

    /* THE NIGHT */
    came: 'people came',
    usual: 'The usual',
    usualSay: 'A {dow} at {room} usually does about {n}.',
    usualSayHere: 'A {dow} here usually does about {n}.',
    usualNone: 'Nobody knew what to expect.',
    guess: 'Your guess',
    guessSay: 'You guessed {lo} to {hi}.',
    guessIn: 'You called it.',
    guessOff: 'You were off.',
    guessNone: 'You didn’t make a guess this time.',
    turned: '{n} more couldn’t get in.',
    door: '{price} at the door brought in {gross}.',
    doorFree: 'The door was free.',
    kept: 'You kept',
    lost: 'You lost',
    short: 'The door didn’t cover what was owed.',
    left: '{n} was left after everyone was paid.',

    /* HOW YOU BOOKED IT */
    part: {
      BILL: 'The bill', WORD: 'The word', ROOM: 'The room', DOOR: 'The door', MONEY: 'The money'
    },
    partSay: {
      BILL: 'who played, and in what order', WORD: 'how people heard about it', ROOM: 'the room and the night you picked',
      DOOR: 'the door, the sound and the crew', MONEY: 'the deal and how you settled up'
    },
    mark: { 1: 'It hurt the show.', 2: 'It needs work.', 3: 'It did its job.', 4: 'It was good.', 5: 'It couldn’t have gone better.' },
    markSay: '{part}: {m} out of {of}. {word}',
    heads: '{n} people',
    plus: 'about {n} more people',
    minus: 'about {n} fewer people',
    even: 'It came out about even.',
    /* the money and how the bands were treated move what the bands say, not the door */
    paidUp: 'The bands were paid right and they’ll say so.', paidDown: 'The bands weren’t paid what they were promised and they’ll say so.',
    fedUp: 'The bands were looked after and they’ll say so.', fedDown: 'The bands weren’t looked after and they’ll say so.',
    unmeasured: 'Nothing here moved the crowd either way.',

    /* WHAT WENT RIGHT / WHAT NEEDS WORK */
    more: 'About {n} more people',
    fewer: 'About {n} fewer people',
    morePerson: 'About one more person',
    fewerPerson: 'About one fewer person',
    dollars: '{d} at the door',
    felt: 'The bands felt it.',
    feltBad: 'The bands felt that.',
    whatIf: 'What would have changed it',
    teaches: 'There’s a lesson in this one. Look for it in the feed.',
    couldnt: 'What you couldn’t have known',
    couldntSay: 'You couldn’t have known this one ahead of time.',
    luck: 'Luck',
    rightNone: 'Nothing you did stood out as a big help this time. A show can go fine without one thing carrying it.',
    workNone: 'Nothing you could have changed hurt this show. That’s a well-booked night.',

    /* THE BANDS */
    pull: 'People they bring here',
    pullSay: 'About {a} before, {b} now.',
    pullSame: 'About {a}, same as before.',
    trust: 'How they are with you',
    trustSay: '{a} before, {b} now.',
    trustSame: 'Still {a}.',
    because: 'Because {list}.',
    and: 'and',
    hostGood: 'They had a good night.',
    hostOk: 'It was an ordinary night for them.',
    hostBad: 'They had a rough night.',
    rub: 'Playing on this bill gave them a lift. Their crowd should grow faster for it.',
    room: 'The room',
    roomSay: 'How {room} feels about you: {a} before, {b} now.',
    bandsNone: 'Nobody on the bill to look at.',

    /* YOU */
    you: {
      name: 'Your name', word: 'Word in town', regulars: 'Regulars', followers: 'Followers', vibe: 'The vibe', stress: 'Stress', cash: 'Cash'
    },
    youSay: {
      name: 'how many people know you book shows', word: 'what the town says about your shows', regulars: 'people who come because it’s your show',
      followers: 'people who follow your posts', vibe: 'how the scene feels at your shows', stress: 'how worn down you are', cash: 'what you have, in the envelope and the bank'
    },
    up: 'Up {d}.', down: 'Down {d}.', same: 'No change.', upLittle: 'Up a little.', downLittle: 'Down a little.',
    tier: 'Bands see the town as {t} now.',
    upMoney: 'Up {d}.', downMoney: 'Down {d}.',
    fromTo: '{a} to {b}.',
    youNone: 'Nothing about you was measured this time.',

    /* the words for each cause: what you did, said plainly. up when it helped, down when it hurt. */
    cause: {
      GENRE_MIX: { up: 'The bands on the bill share a crowd, so people stayed for every set.', down: 'The bands on the bill don’t share a crowd, so people drifted out between sets.' },
      GEN_MIX: { up: 'The bands drew people of about the same age, so the room stayed full all night.', down: 'The bill mixed kids and older people, so every set played to half the room.' },
      ORDER: { up: 'The order of the bands worked, and people stayed for the last one.', down: 'The order of the bands was off, and people left before the end.' },
      RUNTIME: { up: 'The night ran a good length and nobody got tired of it.', down: 'The night ran too long, and people went home before the last band.' },
      ROOM_FIT: { up: 'The room fit the crowd, so it felt full.', down: 'The room didn’t fit this crowd.' },
      AGE_GATE: { up: 'The age rule at the door let in the people who wanted to come.', down: 'The age rule at the door kept out people who wanted to come.' },
      NIGHT: { up: 'It was a good night of the week for a show.', down: 'It was a slow night of the week for a show.' },
      PROMO_ANNOUNCE: { up: 'You announced the show early enough for people to plan on it.', down: 'The show was announced late, and people already had plans.' },
      PROMO_FLYER: { up: 'The flyer was out in time for people to see it.', down: 'The flyer went out late, or not at all.' },
      PROMO_POSTERS: { up: 'Your flyers were up where people look.', down: 'There weren’t enough flyers up around town.' },
      PROMO_SHARES: { up: 'The bands shared the show with their people.', down: 'The bands didn’t share the show much.' },
      PROMO_DMS: { up: 'You messaged people yourself, and they came.', down: 'You didn’t message people yourself, and some never heard about it.' },
      PROMO_PUSH: { up: 'The last push in the days before brought people out.', down: 'There was no last push in the days before the show.' },
      PROMO_EXIT: { up: 'People heard about this show at the one before it.', down: 'Nobody heard about this show at the one before it.' },
      DOOR_PRICE: { up: 'The door price was right for this crowd.', down: 'The door price kept some people away.' },
      DOOR_COUNT: { up: 'Somebody kept a good count at the door.', down: 'The count at the door was sloppy, and money slipped by.' },
      SOUND: { up: 'The sound was good, and the bands could hear themselves.', down: 'The sound was rough, and people noticed.' },
      COMPETITION: { up: 'Nothing else in town pulled people away that night.', down: 'Another show in town that night split the crowd.' },
      TOWN_EVENT: { up: 'Something going on in town brought people out.', down: 'Something else going on in town kept people busy.' },
      TREND: { up: 'The kind of music on the bill is what people want right now.', down: 'The kind of music on the bill isn’t what people want right now.' },
      DRAW_AWAY: { up: 'The touring band already has people here.', down: 'The touring band doesn’t have many people here yet.' },
      LOCAL_DRAW: { up: 'The local bands brought their friends.', down: 'The local bands didn’t bring many people.' },
      OVERUSE: { up: 'The bands hadn’t played too much lately, so people wanted to see them.', down: 'The bands had played too much lately, and people skipped this one.' },
      REPEAT: { up: 'People were glad to see a show like this again.', down: 'This show was too much like one people saw not long ago.' },
      REGULARS: { up: 'Your regulars came out because it was your show.', down: 'Fewer of your regulars came out this time.' },
      HOSPITALITY: { up: 'The bands were fed and thanked, and they noticed.', down: 'The bands weren’t looked after the way they should have been.' },
      PAY: { up: 'The bands got what they were promised, or more.', down: 'The bands didn’t get what they were promised.' },
      ADVANCE: { up: 'You went over the night with everyone ahead of time, so nothing got missed.', down: 'You didn’t go over the night with everyone ahead of time, and things got missed.' },
      VENUE_REP: { up: 'The room has a good name with people who go to shows.', down: 'The room has a bad name with some people who go to shows.' },
      SAFETY: { up: 'People felt safe at the show.', down: 'Some people didn’t feel safe at the show.' },
      FLYER_INFO: { up: 'The flyer had everything people needed to find the show.', down: 'The flyer was missing something people needed to find the show.' }
    },
    /* why a band trusts you more or less after the night (the trust events, SB.Enums.TRUST) */
    why: {
      PAID_AGREED: 'you paid what you said you would', PAID_MORE: 'you paid them more than you said', GOOD_SLOT: 'they got a good slot',
      GOOD_NIGHT: 'it was a good night', FIRST_SHOW: 'it was their first show', WITH_HERO: 'they played with a band they love',
      DETAILS: 'you got the details right', FED: 'you fed them', THANKED: 'you thanked them', REBOOKED: 'you booked them again',
      TOUR_BOOKED: 'you gave their tour a date', COLD_BOOKED: 'you booked them without knowing them', CAME_OUT: 'you came out to their shows',
      GAVE_ALL: 'you gave them all of the door', UNANSWERED: 'you left them waiting on an answer', DROPPED_ASK: 'you dropped them from the ask',
      BUMPED: 'you bumped them off the bill', EMPTY_ROOM: 'they played to an empty room', BAD_SOUND: 'the sound was bad',
      PAID_SHORT: 'they got paid short', TOOK_TOO_MUCH: 'you kept too much of the door', CANCELLED: 'you called off a show on them',
      BAD_BILL: 'the bill didn’t suit them', PROMISE_BROKEN: 'you broke a promise', SHORT_ANSWER: 'you were short with them',
      ASKED_TO_GIVE: 'you asked them to take less', CLOSED_RANKS: 'their friends sided with them', LISTED_WRONG: 'they were listed wrong on the flyer',
      NOT_ADVANCED: 'you never went over the night with them', ASKED_AROUND: 'you asked around about them first',
      STIFFED: 'they didn’t get what they were promised'
    }
  };

  var ORDER = ['NIGHT', 'BOOKED', 'RIGHT', 'WORK', 'BANDS', 'YOU'];
  var PAPERS = ['white', 'canary', 'bone', 'pink', 'blue', 'green', 'salmon'];
  var CROWD = ['crowd-01', 'crowd-02', 'crowd-03', 'crowd-04'];
  var PERCENT = { name: 1, word: 1, vibe: 1, stress: 1 };     // bars on a 0 to 100 scale; the rest scale to their own size

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function Kt() { return SB.UI.Kit; }
  function cal() { return SB.UI.calKit || null; }
  function F() { return SB.Finish || null; }
  function L(key, ctx) { return SB.text.label('ui.ratings.' + key, ctx); }
  function hasL(key) { try { return SB.text.has('ui.ratings.' + key); } catch (e) { return false; } }
  function has(key) { try { return SB.text.has('strings.' + key) || SB.text.has(key); } catch (e) { return false; } }
  function word(key, fb, ctx) { return has(key) ? SB.text.label(key, ctx) : (fb === undefined ? '' : fb); }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'ratings', String(e && e.message)); return fb; } }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function money(n) { return SB.text.money ? SB.text.money(n || 0) : '$' + Math.round(n || 0); }
  function signedMoney(n) { return (n > 0 ? '+' : (n < 0 ? '−' : '')) + money(Math.abs(n || 0)); }
  function seedOf(s) { var x = 0, i; s = String(s || ''); for (i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0; return x; }
  function reduced() {
    var d = typeof document !== 'undefined' ? document : null, r = d && d.documentElement, m;
    if (!r) return true;
    if (r.getAttribute && r.getAttribute('data-motion') === 'reduce') return true;
    try { m = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { m = null; }
    return !!(m && m.matches);
  }
  /* the engine's label keys, mapped onto this file's words */
  function causeWords(cause, up) { var k = 'cause.' + cause + '.' + (up ? 'up' : 'down'); return hasL(k) ? L(k) : String(cause || '').toLowerCase().replace(/_/g, ' '); }
  function trustStage(v) {
    var cuts = (SB.Config && SB.Config.TRUST_STAGES) || [20, 40, 60, 75], st = ['SOUR', 'STRANGER', 'WORKING', 'TRUSTED', 'ALLY'], i, n = 0;
    if (!Array.isArray(cuts)) cuts = [cuts.STRANGER || 20, cuts.WORKING || 40, cuts.TRUSTED || 60, cuts.ALLY || 75];
    for (i = 0; i < cuts.length; i++) if (v >= cuts[i]) n = i + 1;
    return word('stage.' + st[Math.min(n, 4)], st[Math.min(n, 4)].toLowerCase());
  }
  function joinAnd(list) {
    if (list.length < 2) return list.join('');
    return list.slice(0, -1).join(', ') + ' ' + L('and') + ' ' + list[list.length - 1];
  }
  function capFirst(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }

  SB.UI.screen('ratings', {
    rail: null, title: 'ui.ratings.title', full: true,
    mount: function (root, params) {
      var S0 = SB.UI.game(), showId = params && params.showId, built = null, idx = 0, timers = [], busy = false, still = false,
          el, page, kickEl, countEl, headEl, bodyEl, footEl, alive = true;

      /* no show named: the last one played */
      if (!showId && S0) showId = safe(function () { var l = SB.Shows.list(S0, { status: ['PLAYED'] }) || []; return l.length ? l[l.length - 1].id : null; }, null);
      if (S0 && showId && SB.Ratings && SB.Ratings.build) built = safe(function () { return SB.Ratings.build(S0, showId); }, null);
      var screens = built && Array.isArray(built.screens) ? built.screens.filter(function (x) { return x && ORDER.indexOf(x.id) >= 0; }) : [];
      var show = S0 && S0.shows && showId ? S0.shows[showId] : null;
      var room = show && show.roomId && S0.rooms ? S0.rooms[show.roomId] : null;
      var playedBefore = S0 ? safe(function () { return (SB.Shows.list(S0, { status: ['PLAYED'] }) || []).filter(function (x) { return x.id !== showId; }).length; }, 0) : 0;

      el = h('section', { class: 'rt sb-stage pz' + (reduced() ? ' is-still' : ''), data: { show: showId || '', 'mv-exit': 'wipe' }, role: 'region', aria: { label: L('title') } });
      page = h('div', { class: 'rt-page' });
      kickEl = h('p', { class: 'rt-kick' });
      countEl = h('p', { class: 'rt-count', aria: { live: 'polite' } });
      headEl = h('div', { class: 'rt-headline' });
      bodyEl = h('div', { class: 'rt-body' });
      footEl = h('div', { class: 'rt-foot' });
      page.appendChild(h('header', { class: 'rt-top' }, [kickEl, headEl, countEl]));
      page.appendChild(bodyEl);
      page.appendChild(footEl);
      el.appendChild(h('div', { class: 'rt-table', aria: { hidden: 'true' } }));
      el.appendChild(page);
      root.appendChild(el);

      function later(fn, ms) { var t = setTimeout(function () { if (alive) fn(); }, ms); timers.push(t); return t; }
      function clearTimers() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; }
      function moving() { return !still && !reduced(); }
      /* a move on el at delay ms; returns when it lands, for the busy window */
      var lastAt = 0;
      function move(node, name, delay, cue) {
        if (!node) return;
        if (!moving()) return;
        lastAt = Math.max(lastAt, delay + 340);
        safe(function () { if (F()) F().move(node, name, { delay: delay, cue: cue || null, cueAt: 83, cueOpts: { gain: -6, el: node } }); }, null);
      }
      function count(node, to, delay, fmt, from) {
        if (!node) return;
        fmt = fmt || function (n) { return String(n); };
        if (!moving() || !F()) { node.textContent = fmt(to); return; }
        lastAt = Math.max(lastAt, delay + 4 * 83);
        node.textContent = fmt(from || 0);
        later(function () { safe(function () { F().countUp(node, to, { from: from || 0, fmt: fmt }); }, null); }, delay);
      }

      function render() {
        var sc = screens[idx], last = idx >= screens.length - 1, kids, t;
        clearTimers(); lastAt = 0;
        SB.UI.clear(bodyEl); SB.UI.clear(footEl); SB.UI.clear(headEl);
        kickEl.textContent = L('kicker').toUpperCase() + (show ? ' · ' + safe(function () { return SB.time.fmt(show.day, 'short'); }, '') + (room ? ' · ' + room.name : '') : '');
        if (!sc) {
          countEl.textContent = '';
          headEl.appendChild(Kt().headline(L('title'), { size: 54, light: true, tag: 'h1' }));
          bodyEl.appendChild(Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L('none') })]));
          footEl.appendChild(Kt().button({ label: L('toDesk'), kind: 'primary', big: 26, fk: 'rate-next', data: { tut: 'rate-next' }, on: function () { SB.UI.go('desk'); } }));
          return;
        }
        t = L('screen.' + sc.id);
        countEl.textContent = L('count', { i: idx + 1, n: screens.length });
        headEl.appendChild(Kt().headline(t, { size: 62, light: true, tag: 'h1', cls: 'rt-title' }));
        move(headEl.firstChild, 'slap', 0);
        kids = safe(function () {
          switch (sc.id) {
            case 'NIGHT': return night(sc);
            case 'BOOKED': return booked(sc);
            case 'RIGHT': return causes(sc, true);
            case 'WORK': return causes(sc, false);
            case 'BANDS': return bands(sc);
            case 'YOU': return you(sc);
          }
          return null;
        }, null);
        bodyEl.className = 'rt-body rt-body--' + sc.id.toLowerCase();
        if (kids) [].concat(kids).forEach(function (k) { if (k) bodyEl.appendChild(k); });
        bodyEl.scrollTop = 0;

        var nextT = last ? L('last') : L('next'), nextSay = last ? L('lastSay') : L('nextSay', { t: L('screen.' + screens[idx + 1].id) });
        if (playedBefore > 0 && !last) footEl.appendChild(Kt().button({ label: L('skip'), fk: 'rate-skip', cls: 'rt-skip', on: function () { toFeed(); } }));
        footEl.appendChild(h('span', { class: 'rt-dots', aria: { hidden: 'true' } }, screens.map(function (x, i) { return h('i', { class: 'rt-dot' + (i === idx ? ' is-on' : (i < idx ? ' is-done' : '')) }); })));
        footEl.appendChild(Kt().button({ label: nextT, say: nextSay, kind: 'primary', big: 30, fk: 'rate-next', cls: 'rt-next', data: { tut: 'rate-next' }, on: press }));

        busy = moving() && lastAt > 0;
        if (busy) later(function () { busy = false; }, lastAt + 60);
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { safe(function () { var b = footEl.querySelector('.rt-next'); if (b && alive) b.focus({ preventScroll: true }); }, null); });
      }

      function press() {
        if (busy) { busy = false; still = true; render(); still = false; return; }     // the first press lands everything at once
        if (idx >= screens.length - 1) { toFeed(); return; }
        idx += 1;
        render();
      }
      function toFeed() { if (showId) SB.UI.go('feed', { showId: showId, after: true }); else SB.UI.go('desk'); }

      /* ---------------- THE NIGHT ---------------- */
      function night(sc) {
        var kt = cal(), heads = Math.round(sc.heads || 0), dow = show ? safe(function () { return SB.time.fmt(show.day, 'dow'); }, '') : '',
            fig = h('span', { class: 'rt-fig', text: '0' }), vword, stamp = null, g = sc.guess, guessLine, guessNote, m = sc.money || {}, kept, moneyKids = [], photo;
        count(fig, heads, 260, null, 0);
        vword = sc.verdict ? word('verdict.word.' + sc.verdict, String(sc.verdict).toLowerCase()) : '';
        if (vword) stamp = h('span', { class: 'rt-verdict', role: 'img', aria: { label: vword } },
          kt && kt.stampArt ? kt.pic(330, 118, kt.stampArt(vword.toUpperCase(), 330, 118, 'rv' + showId, kt.TONER)) : h('span', { class: 'rt-verdict-t', text: vword.toUpperCase() }));
        move(stamp, 'stamp', 900, 'stamp');
        if (g) { guessLine = L('guessSay', { lo: Math.round(g.lo), hi: Math.round(g.hi) }); guessNote = g.inside ? L('guessIn') : L('guessOff'); }
        else { guessLine = L('guessNone'); guessNote = ''; }
        photo = safe(function () { return Kt().photo({ id: CROWD[seedOf(showId) % CROWD.length], w: 330, h: 210, paper: 'canary', tape: ['top'], rot: -1.2, seed: 'rt-' + showId, cls: 'rt-photo' }); }, null);

        kept = num(m.playerNet) ? m.playerNet : 0;
        moneyKids.push(h('p', { class: 'rt-money-l', text: m.price > 0 ? L('door', { price: money(m.price), gross: money(m.door) }) : L('doorFree') }));
        if (m.short) moneyKids.push(h('p', { class: 'rt-money-l is-hot', text: L('short') }));
        else if (num(m.left) && m.left > 0) moneyKids.push(h('p', { class: 'rt-money-l', text: L('left', { n: money(m.left) }) }));
        var keptFig = h('strong', { class: 'rt-money-fig' + (kept < 0 ? ' is-down' : ''), text: signedMoney(kept) });
        count(keptFig, kept, 1300, signedMoney, 0);

        var parts = [
          h('div', { class: 'rt-n-crowd' }, [
            photo,
            h('div', { class: 'rt-heads' }, [fig, h('span', { class: 'rt-heads-l', text: L('came') })]),
            sc.turnedAway > 0 ? h('p', { class: 'rt-turned', text: L('turned', { n: Math.round(sc.turnedAway) }) }) : null
          ]),
          h('div', { class: 'rt-n-side' }, [
            Kt().card({ paper: 'white', tape: ['tl'], rot: -1, cls: 'rt-scrap rt-usual', seed: 'u' + showId }, [
              Kt().label(L('usual'), sc.usual > 0 ? String(Math.round(sc.usual)) : ''),
              h('p', { class: 'kt-type', text: sc.usual > 0 ? L(room ? 'usualSay' : 'usualSayHere', { dow: dow || 'night', room: room ? room.name : '', n: Math.round(sc.usual) }) : L('usualNone') })
            ]),
            Kt().card({ paper: 'canary', tape: ['tr'], rot: 1.2, cls: 'rt-scrap rt-guess', seed: 'g' + showId }, [
              Kt().label(L('guess'), g ? Math.round(g.lo) + '–' + Math.round(g.hi) : ''),
              h('p', { class: 'kt-type', text: guessLine }),
              guessNote ? h('p', { class: 'rt-hand' + (g && g.inside ? ' is-good' : ' is-off'), text: guessNote }) : null
            ]),
            stamp,
            sc.verdictLine ? h('p', { class: 'rt-vline', text: sc.verdictLine }) : null
          ]),
          Kt().card({ paper: 'bone', tape: ['tl', 'tr'], rot: -.6, cls: 'rt-money', seed: 'm' + showId }, [
            h('div', { class: 'rt-money-k' }, [Kt().label(kept < 0 ? L('lost') : L('kept')), keptFig]),
            h('div', { class: 'rt-money-ls' }, moneyKids)
          ])
        ];
        safe(function () { var c = parts[1].children || []; move(c[0], 'slap', 420); move(c[1], 'slap', 560); }, null);
        move(parts[2], 'slap', 1150);
        return parts;
      }

      /* ---------------- HOW YOU BOOKED IT ---------------- */
      /* a part moved by pay or by how the bands were treated says what the bands made of it, never a head count */
      function bandsNote(m) {
        var cs = m.causes || [], up = (m.heads || 0) >= 0, hosp;
        if (m.part !== 'MONEY' && !(cs.length && cs.every(function (c) { return c === 'PAY' || c === 'HOSPITALITY'; }))) return '';
        if (!m.heads) return L('even');
        hosp = cs.length && cs.every(function (c) { return c === 'HOSPITALITY'; });
        return L(hosp ? (up ? 'fedUp' : 'fedDown') : (up ? 'paidUp' : 'paidDown'));
      }
      function booked(sc) {
        var marks = sc.marks || [], d = 250;
        return h('ol', { class: 'rt-parts' }, marks.map(function (m, r) {
          var of = m.of || sc.of || 5, mark = Math.max(0, Math.min(of, Math.round(m.mark || 0))), boxes = [], i, b, wd = hasL('mark.' + mark) ? L('mark.' + mark) : '',
              partName = hasL('part.' + m.part) ? L('part.' + m.part) : m.part, note;
          for (i = 0; i < of; i++) {
            b = h('span', { class: 'rt-box' + (i < mark ? ' is-on' : '') + (i < mark && mark <= 2 ? ' is-low' : '') });
            if (i < mark) { move(b, 'stamp', d, i === mark - 1 ? 'stamp' : null); d += 140; }
            boxes.push(b);
          }
          d += 120;
          note = !m.measured ? L('unmeasured') : bandsNote(m) || (m.heads > 0 ? capFirst(L('plus', { n: m.heads })) + '.' : (m.heads < 0 ? capFirst(L('minus', { n: -m.heads })) + '.' : L('even')));
          return h('li', { class: 'rt-part', style: { '--kt-rot': ((r % 2 ? .5 : -.4)) + 'deg' }, role: 'img',
                           aria: { label: L('markSay', { part: partName, m: mark, of: of, word: wd }) + ' ' + note } }, [
            h('div', { class: 'rt-part-k' }, [Kt().label(partName), h('span', { class: 'rt-part-s', text: hasL('partSay.' + m.part) ? L('partSay.' + m.part) : '' })]),
            h('span', { class: 'rt-boxes', aria: { hidden: 'true' } }, boxes),
            h('div', { class: 'rt-part-w', aria: { hidden: 'true' } }, [h('span', { class: 'rt-hand', text: wd }), h('span', { class: 'rt-part-n', text: note })])
          ]);
        }));
      }

      /* ---------------- WHAT WENT RIGHT / WHAT NEEDS WORK ---------------- */
      function worth(r, up) {
        var n = Math.abs(r.heads || 0), t;
        if (r.notHeads) return up ? L('felt') : L('feltBad');
        t = n === 1 ? L(up ? 'morePerson' : 'fewerPerson') : L(up ? 'more' : 'fewer', { n: n });
        if (num(r.dollars) && r.dollars !== 0) t += ' · ' + L('dollars', { d: money(Math.abs(r.dollars)) });
        return t;
      }
      function strip(r, up, i, apart) {
        var paper = apart ? 'blue' : (up ? PAPERS[i % 3] : ['pink', 'salmon', 'bone'][i % 3]), node;
        node = Kt().card({ paper: paper, torn: true, rot: (i % 2 ? .8 : -.7), cls: 'rt-strip' + (up ? ' is-up' : ' is-down') + (apart ? ' is-apart' : ''), seed: 's' + r.cause + i }, [
          h('p', { class: 'rt-strip-did', text: causeWords(r.cause, up) }),
          h('p', { class: 'rt-strip-worth' }, [h('span', { class: 'rt-sign', aria: { hidden: 'true' }, text: up ? '+' : '−' }), worth(r, up)]),
          !up && r.whatIf ? h('div', { class: 'rt-whatif' }, [Kt().label(L('whatIf')), h('p', { class: 'kt-type', text: r.whatIf })]) : null,
          apart ? h('p', { class: 'kt-pencil', text: r.unknown || L('couldntSay') }) : null,
          r.lesson ? h('p', { class: 'rt-clip' }, [clip(), h('span', { text: L('teaches') })]) : null
        ]);
        move(node, 'slap', 260 + i * 170);
        return node;
      }
      function causes(sc, up) {
        var rows = sc.rows || [], mine = rows.filter(function (r) { return !r.hidden; }), apart = rows.filter(function (r) { return r.hidden; }), out = [], n = 0, side = [];
        if (!mine.length) out.push(Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L(up ? 'rightNone' : 'workNone') })]));
        else out.push(h('div', { class: 'rt-strips' }, mine.map(function (r) { return strip(r, up, n++, false); })));
        apart.forEach(function (r) { side.push(strip(r, up, n++, true)); });
        if (!up && sc.unknown && sc.unknown.text) side.push(Kt().card({ paper: 'blue', torn: true, cls: 'rt-strip is-apart', seed: 'unk' + showId }, [h('p', { class: 'kt-type', text: sc.unknown.text })]));
        if (side.length) out.push(h('section', { class: 'rt-apart' }, [Kt().tapeLabel(L('couldnt'), { size: 22, cls: 'rt-apart-k' })].concat(side)));
        if (sc.luck && sc.luck.length) out.push(h('section', { class: 'rt-apart rt-luck' }, [Kt().tapeLabel(L('luck'), { size: 22, cls: 'rt-apart-k' })].concat(sc.luck.filter(function (l) { return l && l.text; }).map(function (l, i) {
          return Kt().card({ paper: 'green', torn: true, rot: i % 2 ? .6 : -.6, cls: 'rt-strip is-luck', seed: 'lk' + i }, [h('p', { class: 'kt-type', text: l.text })]);
        }))));
        return out;
      }
      function clip() {
        return h('span', { class: 'rt-clipart', aria: { hidden: 'true' },
          html: '<svg viewBox="0 0 16 34" width="12" height="26"><path d="M5 30V8a4.5 4.5 0 0 1 9 0v19a3.2 3.2 0 0 1-6.4 0V10" fill="none" stroke="#3a3833" stroke-width="2" stroke-linecap="round"/></svg>' });
      }

      /* ---------------- THE BANDS ---------------- */
      function bands(sc) {
        var list = sc.bands || [], out = [];
        if (!list.length) out.push(Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L('bandsNone') })]));
        out.push(h('div', { class: 'rt-bands' }, list.map(function (x, i) {
          var b = S0 && S0.bands ? S0.bands[x.bandId] : null, mark = null, lines = [], why, node;
          if (b && SB.UI.C && SB.UI.C.BandMark) mark = safe(function () { return SB.UI.C.BandMark({ band: b, size: 64 }); }, null);
          if (x.pull) lines.push(row(L('pull'), Math.round(x.pull[0]) === Math.round(x.pull[1]) ? L('pullSame', { a: Math.round(x.pull[0]) }) : L('pullSay', { a: Math.round(x.pull[0]), b: Math.round(x.pull[1]) }), x.pull[1] - x.pull[0]));
          if (x.trust) {
            var sa = trustStage(x.trust[0]), sb = trustStage(x.trust[1]);
            lines.push(row(L('trust'), sa === sb ? L('trustSame', { a: sa }) : capFirst(L('trustSay', { a: sa, b: sb })), x.trust[1] - x.trust[0]));
          }
          why = (x.why || []).map(function (k) { return hasL('why.' + k) ? L('why.' + k) : ''; }).filter(Boolean).slice(0, 3);
          if (why.length) lines.push(h('p', { class: 'rt-why kt-type', text: L('because', { list: joinAnd(why) }) }));
          else if (num(x.host)) lines.push(h('p', { class: 'rt-why kt-type', text: x.host > .2 ? L('hostGood') : (x.host < -.2 ? L('hostBad') : L('hostOk')) }));
          if (num(x.rub) && x.rub > 1.001) lines.push(h('p', { class: 'rt-rub kt-type', text: L('rub') }));
          node = Kt().card({ paper: PAPERS[(i + 1) % PAPERS.length], tape: [i % 2 ? 'tr' : 'tl'], rot: i % 2 ? 1 : -1, cls: 'rt-band', seed: 'b' + x.bandId }, [
            h('div', { class: 'rt-band-top' }, [mark ? h('span', { class: 'rt-sticker' }, mark) : null, Kt().headline(x.name || (b && b.name) || '', { size: 28, tag: 'h2', max: 300 })]),
            lines
          ]);
          move(node, 'slap', 250 + i * 220);
          return node;
        })));
        if (sc.room && sc.room.rel && room) out.push(Kt().card({ paper: 'kraft', tape: ['top'], cls: 'rt-roomrel', seed: 'rr' + showId }, [
          Kt().label(L('room')), h('p', { class: 'kt-type', text: L('roomSay', { room: room.name, a: trustStage(sc.room.rel[0]), b: trustStage(sc.room.rel[1]) }) })]));
        return out;
      }
      function row(k, text, d) {
        return h('div', { class: 'rt-brow' }, [h('span', { class: 'rt-brow-k', text: k }), h('span', { class: 'rt-brow-v' + (d > 0.05 ? ' is-up' : (d < -0.05 ? ' is-down' : '')), text: text })]);
      }

      /* ---------------- YOU ---------------- */
      function you(sc) {
        var bars = sc.bars || [];
        if (!bars.length) return Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L('youNone') })]);
        return h('ul', { class: 'rt-bars' }, bars.map(function (x, i) {
          var k = x.k, a = num(x.from) ? x.from : 0, b = num(x.to) ? x.to : 0, d = Math.round((b - a) * 10) / 10, isMoney = k === 'cash',
              max = PERCENT[k] ? 100 : Math.max(1, Math.abs(a), Math.abs(b)) * 1.25, pa = Math.max(0, Math.min(100, a / max * 100)), pb = Math.max(0, Math.min(100, b / max * 100)),
              fill = h('span', { class: 'rt-fill' }), ghost = h('span', { class: 'rt-ghost', style: { width: pa + '%' } }), fmt, change, bad = k === 'stress' ? d > 0 : d < 0, node, valEl;
          /* whole numbers, as the player counts them ("8 to 9. Up 1.", never "7.9 to 8.8. Up 0.9."); a real change too small
             to show in whole numbers says so instead of "No change" */
          fmt = isMoney ? function (n) { return money(n); } : function (n) { return String(Math.round(n)); };
          var dw = isMoney ? d : Math.round(b) - Math.round(a);
          change = d === 0 ? L('same') : (!isMoney && dw === 0 ? L(d > 0 ? 'upLittle' : 'downLittle')
            : (dw > 0 ? L(isMoney ? 'upMoney' : 'up', { d: isMoney ? money(dw) : String(dw) }) : L(isMoney ? 'downMoney' : 'down', { d: isMoney ? money(-dw) : String(-dw) })));
          if (k === 'word' && SB.Territory && SB.Territory.tier) {
            var ta = safe(function () { return SB.Territory.tier(a); }, null), tb = safe(function () { return SB.Territory.tier(b); }, null);
            if (ta && tb && ta !== tb && has('wordTier.' + tb + '.name')) change += ' ' + L('tier', { t: word('wordTier.' + tb + '.name', '') });
          }
          valEl = h('span', { class: 'rt-bar-v', text: fmt(b) });
          fill.style.width = (moving() ? pa : pb) + '%';
          if (moving()) { later(function () { fill.style.width = pb + '%'; }, 350 + i * 160); lastAt = Math.max(lastAt, 350 + i * 160 + 700); count(valEl, b, 350 + i * 160, fmt, a); }
          node = h('li', { class: 'rt-bar' + (bad ? ' is-bad' : '') + (d === 0 ? ' is-same' : ''), style: { '--kt-rot': (i % 2 ? .4 : -.4) + 'deg' } }, [
            h('div', { class: 'rt-bar-k' }, [Kt().label(hasL('you.' + k) ? L('you.' + k) : k), h('span', { class: 'rt-bar-s', text: hasL('youSay.' + k) ? L('youSay.' + k) : '' })]),
            h('span', { class: 'rt-track', aria: { hidden: 'true' } }, [ghost, fill]),
            valEl,
            h('span', { class: 'rt-bar-d', text: L('fromTo', { a: fmt(a), b: fmt(b) }) + ' ' + change })
          ]);
          move(node, 'slap', 120 + i * 120);
          return node;
        }));
      }

      render();
      return {
        update: function () { /* nothing here changes with the game: a redraw would only replay the moves */ },
        unmount: function () { alive = false; clearTimers(); }
      };
    }
  });
})(SB);
