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
 * shared ones (SB.Finish: stamp, slap, countUp), staggered; a press while they play finishes them and goes on to the next card
 * in the same press (round 4, G22). A figure that counts up holds its real text, hidden, until the count starts (G7). After the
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
    screen: { NIGHT: 'The night', BOOKED: 'How you booked it', RIGHT: 'What went right', WORK: 'What needs work', BANDS: 'The bands', YOU: 'You', SEWN: 'Almost sewn on', NEXT: 'The next one' },

    /* THE NIGHT */
    came: 'came through the door',
    paidOf: '{paid} of them paid.',
    saleLine: '{paid} paid × {price} = {sale}',
    usual: 'The usual',
    usualSay: 'A {dow} at {room} usually does about {n}.',
    usualSayHere: 'A {dow} here usually does about {n}.',
    usualNone: 'Nobody knew what to expect.',
    guess: 'The crowd guess',
    guessSay: 'The notebook guessed {lo} to {hi}.',
    guessIn: 'The guess held.',
    guessOff: 'The guess was off.',
    guessNone: 'There was no guess this time.',
    turned: '{n} more couldn’t get in.',
    door: '{price} at the door brought in {gross}.',
    doorFree: 'The door was free.',
    short: 'The door didn’t cover what was owed.',
    /* the one receipt, the same words as the settle */
    rcDoor: 'The door took', rcPaid: 'Paid out', rcShare: 'Your share', rcSpent: 'Spent before the night',
    made: 'You made', lost: 'You lost', brokeEven: 'You broke even',
    /* the call at the doors */
    callSay: 'You said {said}. {heads} came.', callGood: 'Good call.', callWrong: 'You said {said}. It ran {was}.',
    callWord: { LIGHT: 'light', ABOUT: 'about right', PACKED: 'packed' },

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
    keep: 'KEEP IT', keepSay: 'Keep this lesson in the folder', kept: 'Kept. It’s in the folder.',
    postBy: '@{handle}: “{text}”',
    couldnt: 'What you couldn’t have known',
    couldntSay: 'You couldn’t have known this one ahead of time.',
    luck: 'Luck',
    rightNone: 'Nothing you did stood out as a big help this time. A show can go fine without one thing carrying it.',
    workNone: 'Nothing you could have changed hurt this show. That’s a well-booked night.',

    /* THE BANDS */
    pull: 'People they bring here',
    pullSay: 'About {a} before, {b} now.',
    pullSame: 'About {a}, same as before.',
    pullFirst: 'First time here.',
    trust: 'How they are with you',
    trustSay: '{a} before, {b} now.',
    trustSame: 'Still {a}.',
    because: 'Because {list}.',
    and: 'and',
    hostGood: 'They had a good night.',
    hostOk: 'It was an ordinary night for them.',
    hostBad: 'They had a rough night.',
    hostPaid: 'They were paid what you promised. The night itself was rough for them.',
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
    /* round 4 (G28): the cause of a bar that moved, said plainly, by the key SB.Ratings gives it (bar.whyKey). No key, no line. */
    youWhy: {
      name: {
        SMALL_SHOW: 'A small crowd doesn’t spread your name much.', GOOD_SHOW: 'A good crowd gets the show talked about.',
        CLEAN_NIGHT: 'A night with nothing going wrong gets around.', DECAY: 'It drifts down a little in a week with no show.'
      },
      word: {
        HOSTED_WELL: 'The touring bands were looked after, and they’ll talk about it.', HOSTED_BADLY: 'The touring bands weren’t looked after, and they’ll talk about that.',
        DECAY: 'It drifts down a little in a week with no show.'
      },
      stress: {
        OVERTIME: 'You ran past your hours that night.', RAN_SHOW: 'Running a show wears you out.', AFTER_SHIFT: 'You ran a show after a day at work.',
        LOAD: 'You had too many shows going at once.', BROKE: 'Money is tight right now.', BILLS_MISSED: 'A bill went unpaid.',
        DUD: 'The night fell flat.', COVERED: 'You covered a shortfall out of your own pocket.', INCIDENT: 'Something went wrong at the show.',
        CANCELLED: 'A show fell through.', MAJOR: 'It was a hard week.', HARM_OPEN: 'A problem with somebody at your shows is still waiting on you.',
        HOUSEGUEST: 'A band slept at your place.', INBOX: 'Messages piled up waiting for you.', LATE_RENT: 'The rent is late.',
        EVENT: 'Something came up.', WEEK: 'A week went by, and it eased off.', UNSPENT: 'You had hours you didn’t spend.',
        DAY_OFF: 'You had a day off.', PHONE_OFF: 'You had a day with your phone off.', WENT_OUT: 'You went out to a show just to enjoy it.',
        GREAT_NIGHT: 'The night went right.', THANKED: 'Somebody thanked you and meant it.', CUSHION: 'You have two months of bills in the bank.',
        NO_SHOW_WEEK: 'It was a week with no show of yours.', JOURNAL: 'You wrote it all down.', WORKOUT: 'You went for a run.',
        SLEPT: 'You went to bed early.', FRIENDS: 'You spent a night with friends.'
      }
    },
    stressUp: 'Up {d}. Higher is worse.', stressDown: 'Down {d}. Lower is better.', stressUpLittle: 'Up a little. Higher is worse.', stressDownLittle: 'Down a little. Lower is better.',
    up: 'Up {d}.', down: 'Down {d}.', same: 'No change.', upLittle: 'Up a little.', downLittle: 'Down a little.',
    tier: 'Bands see the town as {t} now.',
    upMoney: 'Up {d}.', downMoney: 'Down {d}.',
    /* the cash bar says what the show did (the receipt's figure), and keeps anything else that moved the cash apart */
    cashMade: 'The show made {d}.', cashLost: 'The show lost {d}.', cashEven: 'The show broke even.',
    /* when some of the show's costs were paid before the night, the bar starts from the cash the night really started with and says so */
    cashMadeP: 'The show made {d}, counting the {p} you paid before the night.', cashLostP: 'The show lost {d}, counting the {p} you paid before the night.',
    cashEvenP: 'The show broke even, counting the {p} you paid before the night.', fromToNight: '{a} to {b} tonight.',
    /* round 4 (G7): in the order it was lived: what came in tonight, what had gone out before it, and so what the show made */
    gapMade: '{share} came in tonight. {p} had gone out before the night, so the show made {d}.',
    gapLost: '{share} came in tonight. {p} had gone out before the night, so the show lost {d}.',
    gapEven: '{share} came in tonight. {p} had gone out before the night, so the show broke even.',
    cashOtherUp: 'Pay and other money came in too: {d}.', cashOtherDown: 'Bills and other things took {d} too.',
    cashSplit: '{bank} in the bank and {fund} in the cash box.',
    /* the regulars bar counts the named people in the folder */
    regCame: 'Out tonight: {names}.', regLeft: '{names} stopped coming.',
    fromTo: '{a} to {b}.',
    youNone: 'Nothing about you was measured this time.',

    /* ALMOST SEWN ON, and the buy button on a row of what needs work */
    sewnHow: 'These patches are close. A few more nights like the last one and they go on the jacket.',
    sewnCount: '{have} of {need}',
    buy: 'BUY {name}, {price}',
    buySay: 'Buy {name} for {price}',
    bought: 'Bought.',
    buyNo: 'Not bought.',

    /* bigger moves (B6): where tonight's money went, toward the piece of gear the box is saving for; the same button as above, worded for the box */
    gearMade: '{made} tonight. {have} of {cost} toward {label}.',
    gearNone: 'Nothing for the box tonight. {have} of {cost} toward {label}.',
    gearReady: 'There is enough in the box to buy {label}.',
    gearBar: '{have} of {cost}',
    buyBox: 'BUY {name} · {price}',

    /* bigger moves (B5): the last card, the next show one press away */
    nextBand: '{band} wrote about {dow} the {d:ord}.',
    nextBandNo: '{band} wrote about a night.',
    openMessage: 'OPEN THEIR MESSAGE', openMessageSay: 'Leave the ratings and open {band}\u2019s message on the phone',
    nextNight: '{room} has {dow} the {d:ord} open, and they\u2019d have you back.',
    takeNight: 'TAKE THAT NIGHT', takeNightSay: 'Book {dow} the {d:ord} at {room} now',
    nextBooked: 'It\u2019s booked: {dow} the {d:ord} at {room}.',
    nextNotebook: 'It\u2019s in your notebook when you\u2019re done here.',
    nextNo: 'That didn\u2019t go through.',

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
      PROMO_POSTERS: { up: 'Your flyers were up where people look.', down: 'Your flyers went up late, or in too few places.', downFew: 'Your flyers only went up in part of town.', downLate: 'Your flyers went up, but late.' },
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
      PAID_AGREED: 'you paid what you said you would', PAID_MORE: 'you paid them more than you said', PAID_SHARE: 'they got a share on top of what you agreed', GOOD_SLOT: 'they got a good slot',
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

  var ORDER = ['NIGHT', 'BOOKED', 'RIGHT', 'WORK', 'BANDS', 'YOU', 'SEWN'];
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
  function causeWords(cause, up, why) {
    var k = 'cause.' + cause + '.' + (up ? 'up' : 'down');
    if (!up && why && hasL(k + (why === 'FEW' ? 'Few' : 'Late'))) k += (why === 'FEW' ? 'Few' : 'Late');      // the flyers: too few places, or late (SB.Feedback.postersWhy)
    return hasL(k) ? L(k) : String(cause || '').toLowerCase().replace(/_/g, ' ');
  }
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
      var screens = built && Array.isArray(built.screens) ? built.screens.filter(function (x) { return x && ORDER.indexOf(x.id) >= 0 && x.id !== 'SEWN'; }) : [];
      /* the last card: the patches nearest to sewn on, at most three; none when there is nothing close */
      var sewn = screens.length && S0 && SB.Patches && SB.Patches.nearest ? safe(function () { return (SB.Patches.nearest(S0, 3) || []).slice(0, 3); }, []) : [];
      if (sewn.length) screens.push({ id: 'SEWN', rows: sewn });
      /* bigger moves (B5): the last card, THE NEXT ONE, when the band that wrote or the room's night is there to take (read once, at the
         start: taking the night turns it off in the engine, and the row has to go on saying it is booked) */
      var starts = screens.length && S0 && showId && SB.Rooms && typeof SB.Rooms.nextStarts === 'function' ? safe(function () { return SB.Rooms.nextStarts(S0, showId); }, null) : null;
      if (starts && (starts.band || starts.night)) screens.push({ id: 'NEXT', band: starts.band || null, night: starts.night || null });
      var tookNext = null;      // what taking the room's night gave back, once it has been pressed
      var seen = {};      // sentences already printed on this screen: a sentence is never printed twice on one page
      function once(t) { if (!t || seen[t]) return false; seen[t] = true; return true; }
      var show = S0 && S0.shows && showId ? S0.shows[showId] : null;
      var room = show && show.roomId && S0.rooms ? S0.rooms[show.roomId] : null;
      var played = show && S0 ? safe(function () { return SB.Shows.list(S0, { status: ['PLAYED'] }) || []; }, []) : [];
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
        /* the page never holds a number that is not the real one: the figure keeps its final text, hidden, until its count-up starts */
        node.textContent = fmt(to);
        if (!moving() || !F()) return;
        lastAt = Math.max(lastAt, delay + 4 * 83);
        node.classList.add('rt-wait');
        later(function () { node.classList.remove('rt-wait'); safe(function () { F().countUp(node, to, { from: from || 0, fmt: fmt }); }, null); }, delay);
      }

      function render() {
        var sc = screens[idx], last = idx >= screens.length - 1, kids, t;
        clearTimers(); lastAt = 0; seen = {};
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
            case 'SEWN': return sewnOn(sc);
            case 'NEXT': return nextOne(sc);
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
        busy = false;      // a press while the card is still landing finishes it and goes on, in the same press (G22)
        if (idx >= screens.length - 1) { toFeed(); return; }
        idx += 1;
        render();
      }
      function toFeed() { if (showId) SB.UI.go('feed', { showId: showId, after: true }); else SB.UI.go('desk'); }

      /* ---------------- the friend's calls (bigger moves B4): one typed line for each, said once ---------------- */
      function callLines() {
        var list = built && Array.isArray(built.calls) ? built.calls : [], out = [];
        list.forEach(function (c) { if (c && c.text && once(c.text)) out.push(h('p', { class: 'rt-vline rt-callline', data: { call: c.k || '' }, text: c.text })); });
        return out.length ? out : null;
      }

      /* ---------------- where tonight's money went (bigger moves B6) ---------------- */
      function lowerFirst(t) { t = String(t || ''); return t.charAt(0).toLowerCase() + t.slice(1); }
      /* one line from SB.Gear.toward: what the show made for the box and how far that piece of gear is. null with nothing to save toward.
         full: also the bar, and the buy button when the box already has enough. */
      function gearBlock(made, full) {
        var tw = S0 && showId && SB.Gear && typeof SB.Gear.toward === 'function' ? safe(function () { return SB.Gear.toward(S0, showId); }, null) : null, g = tw && tw.goal, m, label, t, kids = [], buy;
        if (!g) return null;
        m = tw && num(tw.made) ? tw.made : (num(made) ? made : 0);
        label = lowerFirst(g.label);
        t = g.ready ? L('gearReady', { label: label }) : (m > 0 ? L('gearMade', { made: money(m), have: money(g.have), cost: money(g.cost), label: label })
                                                              : L('gearNone', { have: money(g.have), cost: money(g.cost), label: label }));
        /* only the full block takes the once-per-page slot: the short one that rides on a note must not use it up (recheck A4: the money card lost its line) */
        if (full ? !once(t) : !t) return null;
        kids.push(h('p', { class: 'rt-money-l rt-gear-l', text: t }));
        if (full) {
          kids.push(h('span', { class: 'rt-track rt-gear-track', role: 'img', aria: { label: L('gearBar', { have: money(g.have), cost: money(g.cost) }) } }, [h('span', { class: 'rt-fill', style: { width: Math.max(0, Math.min(100, g.pct || 0)) + '%' } })]));
          buy = g.ready ? buyRow(g.id, true) : null;
          if (buy) kids.push(buy);
        }
        return h('div', { class: 'rt-gear' + (g.ready ? ' is-ready' : ''), data: { gear: g.id } }, kids);
      }

      /* ---------------- THE NEXT ONE (bigger moves B5) ---------------- */
      function dayWords(day) { return { dow: safe(function () { return SB.time.fmt(day, 'dow'); }, ''), d: safe(function () { return SB.time.date(day).d; }, day) }; }
      function nextOne(sc) {
        var rows = [], b = sc.band, n = sc.night, w, node;
        if (b) {
          w = dayWords(b.day);
          node = Kt().card({ paper: 'canary', tape: ['tl'], rot: -.8, cls: 'rt-nextrow rt-next-band', seed: 'nb' + showId }, [
            h('p', { class: 'kt-type rt-next-t', text: L('nextBand', { band: b.band || '', dow: w.dow, d: w.d }) }),
            h('div', { class: 'rt-next-do' }, [Kt().button({ label: L('openMessage'), say: L('openMessageSay', { band: b.band || '' }), kind: 'primary', big: 22, fk: 'next-message', cls: 'rt-openmsg',
              on: function () { SB.UI.go('inbox', { requestId: b.requestId }); } })])
          ]);
          move(node, 'slap', 200); rows.push(node);
        }
        if (n) {
          node = Kt().card({ paper: 'bone', tape: ['tr'], rot: .9, cls: 'rt-nextrow rt-next-night', seed: 'nn' + showId }, [h('div', { class: 'rt-next-body' }, nightRow(n))]);
          move(node, 'slap', 380); rows.push(node);
        }
        return h('div', { class: 'rt-nextrows' }, rows);
      }
      /* the room's night: the sentence and TAKE THAT NIGHT; once taken, the row says it is booked (or what the room wants first) and the button is gone */
      function nightRow(n) {
        var w = dayWords(n.day), ctx = { room: n.room || '', dow: w.dow, d: w.d }, kids, note, btn, r = tookNext;
        if (r) {
          kids = [h('p', { class: 'kt-type rt-next-t is-booked', text: r.booked === false || r.held ? (r.text || L('nextBooked', ctx)) : L('nextBooked', ctx) })];
          if (stillWalking()) kids.push(h('p', { class: 'rt-hand is-good rt-next-note', text: L('nextNotebook') }));
          return kids;
        }
        note = h('p', { class: 'kt-pencil rt-next-note', aria: { live: 'polite' } });
        btn = Kt().button({ label: L('takeNight'), say: L('takeNightSay', ctx), kind: 'primary', big: 22, fk: 'next-take', cls: 'rt-takenight',
          on: function () {
            var res;
            if (tookNext) return;
            res = SB.UI.act(function (x) { return SB.Rooms.takeNext(x, showId); });
            if (!res || res.ok === false) { note.textContent = (res && res.why) || L('nextNo'); return; }
            tookNext = res;
            redrawNight(n);
            /* the walkthrough still has the feed and the folder to show: stay on the card. Otherwise the press opens that show's page. */
            if (!stillWalking() && res.showId) SB.UI.go('show', { showId: res.showId });
          } });
        return [h('p', { class: 'kt-type rt-next-t', text: L('nextNight', ctx) }), h('div', { class: 'rt-next-do' }, [btn]), note];
      }
      function redrawNight(n) {
        var host = bodyEl.querySelector('.rt-next-body');
        if (!host) return;
        SB.UI.clear(host);
        nightRow(n).forEach(function (k) { host.appendChild(k); });
      }
      function stillWalking() { return !!(SB.Tutorial && typeof SB.Tutorial.current === 'function' && safe(function () { return SB.Tutorial.current(S0); }, null)); }

      /* ---------------- THE NIGHT ---------------- */
      function night(sc) {
        var kt = cal(), heads = Math.round(sc.heads || 0), dow = show ? safe(function () { return SB.time.fmt(show.day, 'dow'); }, '') : '',
            fig = h('span', { class: 'rt-fig', text: String(Math.round(sc.heads || 0)) }), vword, stamp = null, g = sc.guess, guessLine, guessNote, m = sc.money || {}, kept, moneyKids = [], photo;
        count(fig, heads, 260, null, 0);
        vword = sc.verdict ? word('verdict.word.' + sc.verdict, String(sc.verdict).toLowerCase()) : '';
        if (vword) stamp = h('span', { class: 'rt-verdict', role: 'img', aria: { label: vword } },
          kt && kt.stampArt ? kt.pic(330, 118, kt.stampArt(vword.toUpperCase(), 330, 118, 'rv' + showId, kt.TONER)) : h('span', { class: 'rt-verdict-t', text: vword.toUpperCase() }));
        move(stamp, 'stamp', 900, 'stamp');
        if (g) { guessLine = L('guessSay', { lo: Math.round(g.lo), hi: Math.round(g.hi) }); guessNote = g.inside ? L('guessIn') : L('guessOff'); }
        else { guessLine = L('guessNone'); guessNote = ''; }
        var dc = show && show.result && show.result.doorCall && show.result.doorCall.said ? show.result.doorCall : null;
        photo = safe(function () { return Kt().photo({ id: CROWD[seedOf(showId) % CROWD.length], w: 330, h: 210, paper: 'canary', tape: ['top'], rot: -1.2, seed: 'rt-' + showId, cls: 'rt-photo' }); }, null);

        var rc = show && showId ? safe(function () { return SB.Night && SB.Night.receipt ? SB.Night.receipt(S0, showId) : null; }, null) : null;
        kept = rc ? rc.made : (num(m.playerNet) ? m.playerNet : 0);
        var hd = rc && rc.heads ? rc.heads : null;
        if (rc) {
          /* the settle's own line, first: the people who paid, at the price, and what that came to (not on a donation door, not when it was not kept) */
          if (hd && !hd.donation && num(hd.paid) && num(hd.price) && num(hd.sale)) moneyKids.push(h('p', { class: 'rt-money-l rt-rc rt-rc-sale', text: L('saleLine', { paid: hd.paid, price: money(hd.price), sale: money(hd.sale) }) }));
          [['rcDoor', rc.door], ['rcPaid', rc.paidOut], ['rcShare', rc.share], ['rcSpent', rc.spentBefore]].forEach(function (x) {
            moneyKids.push(h('p', { class: 'rt-money-l rt-rc' }, [h('span', { class: 'rt-rc-k', text: L(x[0]) }), h('span', { class: 'rt-rc-v', text: money(x[1]) })]));
          });
        } else {
          moneyKids.push(h('p', { class: 'rt-money-l rt-rc' }, [h('span', { class: 'rt-rc-k', text: L('rcDoor') }), h('span', { class: 'rt-rc-v', text: money(m.door) })]));
        }
        if (m.short) moneyKids.push(h('p', { class: 'rt-money-l is-hot', text: L('short') }));
        /* the one bold figure: what the night came to for you */
        var keptFig = kept === 0 ? null : h('strong', { class: 'rt-money-fig' + (kept < 0 ? ' is-down' : ''), text: money(Math.abs(kept)) });
        if (keptFig) count(keptFig, Math.abs(kept), 1300, money, 0);

        var parts = [
          h('div', { class: 'rt-n-crowd' }, [
            photo,
            h('div', { class: 'rt-heads' }, [fig, h('span', { class: 'rt-heads-l', text: L('came') })]),
            hd && num(hd.paid) ? h('p', { class: 'rt-paidof', text: L('paidOf', { paid: Math.round(hd.paid) }) }) : null,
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
              guessNote ? h('p', { class: 'rt-hand' + (g && g.inside ? ' is-good' : ' is-off'), text: guessNote }) : null,
              dc ? h('p', { class: 'kt-type rt-call', text: L('callSay', { said: L('callWord.' + dc.said), heads: Math.round(dc.heads) }) }) : null,
              dc && dc.right ? h('p', { class: 'rt-hand is-good rt-call-good', text: L('callGood') }) : null,
              dc && !dc.right && dc.was && hasL('callWord.' + dc.was) ? h('p', { class: 'rt-hand is-off rt-call-off', text: L('callWrong', { said: L('callWord.' + dc.said), was: L('callWord.' + dc.was) }) }) : null
            ]),
            stamp,
            sc.verdictLine ? h('p', { class: 'rt-vline', text: sc.verdictLine }) : null,
            callLines()
          ]),
          Kt().card({ paper: 'bone', tape: ['tl', 'tr'], rot: -.6, cls: 'rt-money', seed: 'm' + showId }, [
            h('div', { class: 'rt-money-k' }, [Kt().label(kept < 0 ? L('lost') : (kept === 0 ? L('brokeEven') : L('made'))), keptFig]),
            h('div', { class: 'rt-money-ls' }, moneyKids),
            gearBlock(kept, true)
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
        if (r.notHeads) { t = up ? L('felt') : L('feltBad'); return once(t) ? t : ''; }
        t = n === 1 ? L(up ? 'morePerson' : 'fewerPerson') : L(up ? 'more' : 'fewer', { n: n });
        if (num(r.dollars) && r.dollars !== 0) t += ' · ' + L('dollars', { d: money(Math.abs(r.dollars)) });
        return t;
      }
      function strip(r, up, i, apart) {
        var paper = apart ? 'blue' : (up ? PAPERS[i % 3] : ['pink', 'salmon', 'bone'][i % 3]), node, wt = worth(r, up),
            pw = !up && r.cause === 'PROMO_POSTERS' && show && SB.Feedback && SB.Feedback.postersWhy ? safe(function () { return SB.Feedback.postersWhy(S0, show); }, null) : null;
        node = Kt().card({ paper: paper, torn: true, rot: (i % 2 ? .8 : -.7), cls: 'rt-strip' + (up ? ' is-up' : ' is-down') + (apart ? ' is-apart' : ''), seed: 's' + r.cause + i }, [
          h('p', { class: 'rt-strip-did', text: causeWords(r.cause, up, pw) }),
          wt ? h('p', { class: 'rt-strip-worth' }, [h('span', { class: 'rt-sign', aria: { hidden: 'true' }, text: up ? '+' : '−' }), wt]) : null,
          !up && r.whatIf ? h('div', { class: 'rt-whatif' }, [Kt().label(L('whatIf')), h('p', { class: 'kt-type', text: r.whatIf })]) : null,
          apart ? h('p', { class: 'kt-pencil', text: r.unknown || L('couldntSay') }) : null,
          r.lesson ? keepBlock(r) : null,
          !up && !apart ? buyRow(r.gear) : null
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
          return Kt().card({ paper: 'green', torn: true, rot: i % 2 ? .6 : -.6, cls: 'rt-strip is-luck', seed: 'lk' + i }, [h('p', { class: 'kt-type', text: l.text }), buyRow(l.gear)]);
        }))));
        return out;
      }
      /* a row with gear gets a button that buys it on the spot; a refusal says the engine's why */
      function buyRow(id, box) {
        var g = id && S0 && SB.Gear && SB.Gear.list ? safe(function () { return (SB.Gear.list(S0) || []).filter(function (v) { return v.id === id; })[0] || null; }, null) : null, wrap, btn, note;
        if (!g || g.owned) return null;
        note = h('p', { class: 'kt-pencil rt-buy-note', aria: { live: 'polite' } });
        btn = Kt().button({ label: box ? L('buyBox', { name: String(g.label).toUpperCase(), price: money(g.cost) }) : L('buy', { name: String(g.label).toUpperCase(), price: money(g.cost) }), say: L('buySay', { name: g.label, price: money(g.cost) }), fk: 'buy-' + id, cls: 'rt-buy',
          on: function () {
            var r = SB.UI.act(function (x) { return SB.Gear.buy(x, id); });
            if (r && r.ok !== false) { if (btn.parentNode) btn.parentNode.removeChild(btn); note.textContent = L('bought'); note.className = 'rt-hand is-good rt-buy-note'; }
            else note.textContent = (r && r.why) || L('buyNo');
          } });
        wrap = h('div', { class: 'rt-buyrow' }, [btn, note]);
        return wrap;
      }
      /* the lesson on a row (round 4, Q7): the post that carries it, with KEEP IT. The post is the feed's own, so the feed keeps it either way. */
      function postOf(key) {
        var list = show && S0 && SB.Feed && SB.Feed.list ? safe(function () { return SB.Feed.list(S0, { showId: showId }) || []; }, []) : [], mine = list.filter(function (p) { return p && p.lessonKey === key; });
        mine.sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
        return mine.filter(function (p) { return p.filed !== null && p.filed !== undefined; })[0] || mine[0] || null;
      }
      var keepN = 0;
      function keepBlock(r) {
        var p = postOf(r.lesson), n = ++keepN, wrap, said, tail, btn,
            isKept = p ? (p.filed !== null && p.filed !== undefined) : !!(S0 && SB.IRL && SB.IRL.isFiled && safe(function () { return SB.IRL.isFiled(S0, r.lesson); }, false)),
            text = p ? L('postBy', { handle: p.handle || '', text: p.body || '' }) : (r.line || ''),
            kept = function () { return h('p', { class: 'rt-hand is-good rt-kept', text: L('kept') }); };
        said = h('p', { class: 'rt-keep-t kt-type' }, [clip(), h('span', { text: text })]);
        tail = isKept ? kept() : null;
        if (!tail) {
          btn = Kt().button({ label: L('keep'), say: L('keepSay'), kind: 'primary', big: 22, fk: 'keep-' + n, cls: 'rt-keepit',
            on: function () {
              var res = SB.UI.act(function (x) { return p ? SB.Feed.file(x, p.id) : (SB.IRL.file(x, r.lesson), { ok: true }); });
              if (res && res.ok !== false && wrap && tail.parentNode === wrap) wrap.replaceChild(kept(), tail);
            } });
          tail = h('div', { class: 'rt-keepbox' }, [btn]);
        }
        wrap = h('div', { class: 'rt-keep' }, [said, tail]);
        return wrap;
      }
      function clip() {
        return h('span', { class: 'rt-clipart', aria: { hidden: 'true' },
          html: '<svg viewBox="0 0 16 34" width="12" height="26"><path d="M5 30V8a4.5 4.5 0 0 1 9 0v19a3.2 3.2 0 0 1-6.4 0V10" fill="none" stroke="#3a3833" stroke-width="2" stroke-linecap="round"/></svg>' });
      }

      /* ---------------- THE BANDS ---------------- */
      /* this is the band's first show with the player: no other played show has it on the bill */
      function firstTime(bandId) {
        if (!bandId || !S0 || !S0.shows) return false;
        return !played.some(function (x) {
          var sh = S0.shows[x.id];
          return x.id !== showId && sh && sh.bill && (sh.bill.slots || []).some(function (sl) { return sl && sl.bandId === bandId; });
        });
      }
      function bands(sc) {
        var list = sc.bands || [], out = [];
        if (!list.length) out.push(Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L('bandsNone') })]));
        out.push(h('div', { class: 'rt-bands' }, list.map(function (x, i) {
          var b = S0 && S0.bands ? S0.bands[x.bandId] : null, mark = null, lines = [], why, node;
          if (b && SB.UI.C && SB.UI.C.BandMark) mark = safe(function () { return SB.UI.C.BandMark({ band: b, size: 64 }); }, null);
          var first = firstTime(x.bandId), moved = false, line;
          if (x.pull) lines.push(row(L('pull'), Math.round(x.pull[0]) === Math.round(x.pull[1]) ? (first ? L('pullFirst') : L('pullSame', { a: Math.round(x.pull[0]) })) : L('pullSay', { a: Math.round(x.pull[0]), b: Math.round(x.pull[1]) }), x.pull[1] - x.pull[0]));
          if (x.trust) {
            var sa = trustStage(x.trust[0]), sb = trustStage(x.trust[1]);
            moved = sa !== sb;
            lines.push(row(L('trust'), sa === sb ? L('trustSame', { a: sa }) : capFirst(L('trustSay', { a: sa, b: sb })), x.trust[1] - x.trust[0]));
          }
          /* "Because ..." only when the stage beside it moved; a sentence is never printed twice on the page */
          why = moved ? (x.why || []).map(function (k) { return hasL('why.' + k) ? L('why.' + k) : ''; }).filter(Boolean).slice(0, 3) : [];
          line = why.length ? L('because', { list: joinAnd(why) }) : (num(x.host) ? (x.host > .2 ? L('hostGood') : (x.host < -.2 ? L('hostBad') : L('hostOk'))) : '');
          /* round 4 (G27): a band paid what it was promised never reads "a rough night" as a short pay: the pay is said first, and the reasons after it */
          if (num(x.host) && x.host < -.2) {
            var kind = safe(function () { return SB.Bands && SB.Bands.settleKind ? SB.Bands.settleKind(S0, showId, x.bandId) : null; }, null);
            if (kind === 'AGREED' || kind === 'SHARE' || kind === 'OVER') {
              var all = (x.why || []).map(function (k) { return hasL('why.' + k) ? L('why.' + k) : ''; }).filter(Boolean).slice(0, 3);
              line = L('hostPaid');
              if (once(line)) lines.push(h('p', { class: 'rt-why kt-type', text: line }));
              if (all.length && once(L('because', { list: joinAnd(all) }))) lines.push(h('p', { class: 'rt-why kt-type', text: L('because', { list: joinAnd(all) }) }));
              line = '';
            }
          }
          if (line && once(line)) lines.push(h('p', { class: 'rt-why kt-type', text: line }));
          if (num(x.rub) && x.rub > 1.001 && once(L('rub'))) lines.push(h('p', { class: 'rt-rub kt-type', text: L('rub') }));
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

      /* ---------------- ALMOST SEWN ON ---------------- */
      function sewnOn(sc) {
        var rows = (sc.rows || []).slice(0, 3);
        return [Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none rt-sewn-how' }, [h('p', { class: 'kt-type', text: L('sewnHow') })]),
          h('ul', { class: 'rt-sewn' }, rows.map(function (p, i) {
            var pct = Math.max(4, Math.min(100, Math.round((p.have / Math.max(1, p.need)) * 100))), node;
            node = h('li', { class: 'rt-patch', data: { patch: p.id }, style: { '--kt-rot': (i % 2 ? .6 : -.5) + 'deg' } }, [
              h('span', { class: 'rt-patch-cloth' }, [h('span', { class: 'rt-patch-name', text: String(p.name || p.id).toUpperCase() })]),
              h('span', { class: 'rt-patch-text kt-type', text: p.text || '' }),
              h('span', { class: 'rt-track', aria: { hidden: 'true' } }, [h('span', { class: 'rt-fill', style: { width: pct + '%' } })]),
              h('span', { class: 'rt-patch-n', text: L('sewnCount', { have: p.have, need: p.need }) })
            ]);
            move(node, 'slap', 200 + i * 180);
            return node;
          }))];
      }

      /* ---------------- YOU ---------------- */
      function you(sc) {
        var bars = sc.bars || [], rcp = show && showId && SB.Night && SB.Night.receipt ? safe(function () { return SB.Night.receipt(S0, showId); }, null) : null;
        if (!bars.length) return Kt().card({ paper: 'white', tape: ['tl'], cls: 'rt-none' }, [h('p', { class: 'kt-type', text: L('youNone') })]);
        return h('ul', { class: 'rt-bars' }, bars.map(function (x, i) {
          var k = x.k, a = num(x.from) ? x.from : 0, b = num(x.to) ? x.to : 0, d = Math.round((b - a) * 10) / 10, isMoney = k === 'cash',
              max = PERCENT[k] ? 100 : Math.max(1, Math.abs(a), Math.abs(b)) * 1.25, pa = Math.max(0, Math.min(100, a / max * 100)), pb = Math.max(0, Math.min(100, b / max * 100)),
              fill = h('span', { class: 'rt-fill' }), ghost = h('span', { class: 'rt-ghost', style: { width: pa + '%' } }), fmt, change, bad = k === 'stress' ? d > 0 : d < 0, node, valEl;
          /* whole numbers, as the player counts them ("8 to 9. Up 1.", never "7.9 to 8.8. Up 0.9."); a real change too small
             to show in whole numbers says so instead of "No change" */
          fmt = isMoney ? function (n) { return money(n); } : function (n) { return String(Math.round(n)); };
          /* cash: start from what the booker really had before the night, read off the ledger (the night's own lines against what is
             there now), so "before" matches the desk. What the show cost before the night is the rest of the difference. */
          var prepaid = 0, tonight = false;
          if (isMoney && num(x.made) && S0 && S0.money && S0.money.ledger && show && typeof show.day === 'number') {
            var led = S0.money.ledger, night = 0, hit = false, li;
            for (li = 0; li < led.length; li++) {
              var ln = led[li];
              if (ln && ln.showId === showId && typeof ln.day === 'number' && ln.day >= show.day && ln.cat !== 'MOVE' && num(ln.amount)) { night += ln.amount; hit = true; }
            }
            if (hit) {
              a = Math.round(b - (x.other || 0) - night); d = Math.round((b - a) * 10) / 10;
              prepaid = Math.max(0, Math.round(night - x.made)); tonight = !x.other;
              pa = Math.max(0, Math.min(100, a / max * 100)); ghost.style.width = pa + '%'; bad = d < 0;
            }
          }
          var dw = isMoney ? d : Math.round(b) - Math.round(a), note = '';
          change = d === 0 ? L('same') : (!isMoney && dw === 0 ? L(d > 0 ? 'upLittle' : 'downLittle')
            : (dw > 0 ? L(isMoney ? 'upMoney' : 'up', { d: isMoney ? money(dw) : String(dw) }) : L(isMoney ? 'downMoney' : 'down', { d: isMoney ? money(-dw) : String(-dw) })));
          /* cash: the show's own figure (the receipt's "You made"), anything else that moved it on its own line, and where it sits */
          if (isMoney && num(x.made)) {
            var pk = prepaid > 0 ? 'P' : '', pv = { d: money(Math.abs(x.made)), p: money(prepaid) };
            change = L(x.made > 0 ? 'cashMade' + pk : (x.made < 0 ? 'cashLost' + pk : 'cashEven' + pk), pv);
            /* round 4 (G7): money went out before the night: say what came in tonight, what had gone out, and so what the show made */
            if (rcp && num(rcp.share) && num(rcp.spentBefore) && rcp.spentBefore > 0)
              change = L(x.made > 0 ? 'gapMade' : (x.made < 0 ? 'gapLost' : 'gapEven'), { share: money(rcp.share), p: money(rcp.spentBefore), d: money(Math.abs(x.made)) });
            if (num(x.other) && x.other !== 0) change += ' ' + L(x.other > 0 ? 'cashOtherUp' : 'cashOtherDown', { d: money(Math.abs(x.other)) });
            if (num(x.fund) && x.fund !== 0) note = L('cashSplit', { bank: money(x.bank || 0), fund: money(x.fund) });
            var gl = gearBlock(x.made, false);
            if (gl) note += (note ? ' ' : '') + gl.textContent;
          }
          /* stress: say which way is bad */
          if (k === 'stress' && d !== 0) change = L(dw === 0 ? (d > 0 ? 'stressUpLittle' : 'stressDownLittle') : (dw > 0 ? 'stressUp' : 'stressDown'), { d: String(Math.abs(dw)) });
          var whyLine = x.whyKey && hasL('youWhy.' + k + '.' + x.whyKey) ? L('youWhy.' + k + '.' + x.whyKey) : '';
          if (k === 'regulars' && x.named) {
            if (x.came && x.came.length) note = L('regCame', { names: joinAnd(x.came) });
            if (x.left && x.left.length) note += (note ? ' ' : '') + L('regLeft', { names: joinAnd(x.left) });
          }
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
            h('span', { class: 'rt-bar-d' }, [L(tonight ? 'fromToNight' : 'fromTo', { a: fmt(a), b: fmt(b) }) + ' ' + change, whyLine ? h('span', { class: 'rt-bar-why', text: whyLine }) : null, note ? h('span', { class: 'rt-bar-n', text: note }) : null])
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
