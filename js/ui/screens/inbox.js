/* Scene Booker — ui/screens/inbox.js (the phone close-up, 07-desk.md sections 2 and 2b)
 * The booker's phone, picked up: a xeroxed cut-out phone on the black table, its screen the one lit thing. On the
 * screen: the conversations (a mark, the name on a label strip, the last line, hot-ink "!!" when one needs you), a
 * fringe of tear-off tabs to filter them; a conversation as chat bubbles in the engine's own words with the replies as
 * a fringe of tear-off tabs under the thread; a touring band's request as their page (their mark, two crowds of heads,
 * a tear-off calendar of their dates, the run as a road through real towns, the ask as a note, the ways to find out
 * more as tear-off coupons with clock ticks for hours, what you learned as notes in the margin); an offer as a deal
 * slip with drawn tick boxes and a handwritten figure, stamped with what you owe if nobody comes.
 * One sign per kind of thing (2b): a tear-off tab is a choice or an action, a black label strip opens something, a
 * drawn box is ticked; reading matter carries none of them. The city's hot ink marks only what needs you now.
 * Every picture is drawn with SB.DeskKit and SB.Identity and put through the desk's copier (DeskKit.photocopy).
 * Reads Mail, Requests, Rooms, Money, Shows and public state; changes state only through SB.UI.act.
 * Spec 15 (sections 2, 3, 5, 11): a band's request goes one step at a time: LOOK INTO THEM (SB.Vet, three rows), then
 * CHECKS OUT and FIND A ROOM (or what was found: PASS, TELL THE OTHER BOOKERS, BOOK THEM ANYWAY), the room list inside the
 * phone (SB.Rooms.askable, publicCalendar, askDates), a room's answer with TAKE per night (Rooms.take / passOffer), then
 * TELL THEM IT'S ON (Mail.tellBand) and OPEN THE NOTEBOOK. Trouble messages carry SB.Card's choices; a local band's ask
 * can be met with SB.Card.promise. Two tabs on top: MESSAGES and THE FEED (SB.UI.feedView, js/ui/screens/feed.js).
 * Styles: css/cu-phone.css (ph-) and css/flow-phone.css (fp-).
 */
(function (SB) {
  'use strict';

  SB.Content.ui.inbox = {
    title: 'Messages',
    tabs: { ALL: 'all', NEEDS: 'answer', WAITING: 'waiting', TOURS: 'tours', SWAPS: 'swaps', LOCALS: 'locals', ROOMS: 'rooms', SCENE: 'scene' },
    tabsLong: { ALL: 'All messages', NEEDS: 'Needs an answer', WAITING: 'Waiting on them', TOURS: 'Tours', SWAPS: 'Swaps', LOCALS: 'Local bands', ROOMS: 'Rooms', SCENE: 'The scene' },
    filters: 'Show',
    empty: 'nothing new',
    needs: 'needs an answer',
    needN: '{n} need you',
    unread: 'new',
    lapsed: 'This one has gone by.',
    replyBy: 'answer by {day}',
    qAdvance: 'Nothing to answer here: your advance covers this. It goes out before the show with load-in, set times and the address.',
    qDone: 'The advance you sent answers this.',
    qRules: 'The host\'s rules in it: {rules}',
    qPark: 'Park on the street.',
    qNeighbor: 'The neighbors are close, so keep it down outside.',
    qCurfew: 'Music stops at {t}.',
    sayOther: 'say it another way',
    addBand: 'Add to my bands', addBandL: 'Add {name} to your band stack, so you can put them on a bill',
    addedBand: '{name} are in your band stack now.',
    passed: 'sent: a short no',
    back: 'back to messages',
    backShort: 'back',
    chat: 'chat',
    page: 'about them',
    pageShort: 'about',
    dates: 'Dates they can do',
    datesLine: 'These are the nights you\'ll ask rooms about. Tap the ones you could do.',
    noRoomWrote: 'No room has written yet. To find one, open the room list.',
    ownNight: 'You have a show that night at {room}.',
    ownNightNo: 'You have a show that night.',
    putOnBill: 'put them on your bill', putOnBillL: 'Put {band} on your show that night',
    joinedBill: '{band} is on your {date} show.',
    passedLine: 'You said no. It goes out tonight.',
    glossSay: 'what the band told you they draw',
    glossGuess: 'write your own number here',
    glossEach: 'each little head stands for {n} people',
    glossCut: 'a share of what the door takes',
    glossTba: 'to be announced: no band in that slot yet',
    clash: 'clash',
    route: 'The run',
    here: 'here',
    drive: '{h}h{m}',
    theAsk: 'what they ask',
    askLine: '{band} want {deal}.',
    doorAfter: 'That share comes out after the room and sound are paid.',
    noRoomYet: 'Once you have a room and a night, this message says what you keep if people come.',
    offerNums: 'The money, in words',
    lodging: 'a floor to sleep on',
    meal: 'a meal',
    members: '{n} of them',
    from: 'from {home}',
    theySay: 'they say they draw',
    guess: 'your guess',
    noGuess: 'no idea yet',
    each: 'each head is {n}',
    findOut: 'Find out more',
    vet: { LISTEN: 'listen', CLIP: 'watch a clip', HISTORY: 'past shows', ASK_AROUND: 'ask around', ASK_BOOKER: 'ask a booker' },
    vetLong: { LISTEN: 'Listen to the record', CLIP: 'Watch a live clip', HISTORY: 'Look up their past shows', ASK_AROUND: 'Ask around', ASK_BOOKER: 'Ask a booker on their route' },
    vetDone: 'done',
    aMessage: 'a message',
    hoursN: '{n} hours',
    hour1: '1 hour',
    hrs: '{n}H',
    msgCost: 'MSG',
    notes: 'What you found out',
    flags: 'Worth knowing',
    reply: 'Answer',
    pass: 'pass',
    takeIt: 'take it',
    counter: 'They came back with something else.',
    /* spec 15: the phone walks a band's request one step at a time */
    tabMessages: 'Messages', tabFeed: 'The feed', tabsL: 'Messages or the feed', feedNew: 'new posts',
    feedNone: 'Nobody has posted anything yet.',
    vetHead: 'Look into them',
    vetWhy: 'Everybody gets checked out before you book them. It keeps people at your shows safe.',
    vetRow: { LISTEN: 'listen', PAGE: 'look at their page', AROUND: 'ask around' },
    vetWhat: { LISTEN: 'Put their record on and pay attention to the words.', PAGE: 'Go through their page and their old flyers: who they play with, how they talk to people.',
               AROUND: 'Text a few people who would know them. The answers come in the morning.' },
    vetWait: 'You\'ll hear back in the morning.',
    /* round 4 (G12): what is left before FIND A ROOM opens */
    vetLeft: '{n} left: {list}',
    vetLeftWait: 'Waiting on what you asked around. It comes in the morning.',
    vetWaitShort: 'waiting',
    vetKnown: 'You already know {band}, so there\'s nothing to check.',
    vetBooker: 'ask a booker on their route',
    vetBookerWait: 'A booker in another town can take up to {n} days to write back. If nobody does by then, it says NO ANSWER here.',
    vetBookerNo: 'no answer',
    vetBookerNever: '{who} never wrote back.',
    vetBookerElse: 'ask someone else',
    vetBookerElseL: 'Ask a different booker on their route about {band}',
    vetBookerNobody: 'There\'s nobody else on their route you know to ask.',
    vetBookerWho: 'The booker',
    silentMsg: '{who} never wrote back.',
    checksOut: 'checks out',
    checksOutLine: 'Nothing bad turned up about {band}. Find a room for them.',
    foundHead: 'What you found',
    foundLine: 'You don\'t have to book them. Most bookers would pass.',
    warnedLine: 'You told the other bookers in town.',
    anywayLine: 'You said you\'d book them anyway.',
    anyway: 'book them anyway',
    anywaySure: 'Are you sure? People will find out what you knew when you booked them, and somebody could get hurt.',
    anywayYes: 'yes, book them', anywayNo: 'no, leave it',
    findRoom: 'find a room', askAnother: 'ask another room', findRoomL: 'Open the list of rooms you can ask about their dates',
    roomsHead: 'Rooms you can ask',
    roomsFor: 'For {band}: {nights}.',
    roomsOwn: 'You\'re asking about {nights}.',
    roomsNone: 'There\'s no room here you can ask yet.',
    capN: 'holds about {n}',
    textWho: 'You text {name}.',
    calChip: 'calendar', calTaken: 'taken', seeCal: 'See their calendar', hideCal: 'Close their calendar',
    calPick: 'Tick the open nights you want to ask about.',
    calNone: 'None of those nights are open on their calendar.',
    askAbout: 'ask about {nights}',
    waitingOn: 'waiting on {name}',
    roomNo: '{room} didn\'t have any of those nights.',
    roomHere: 'This show is booked here.',
    offerTerms: 'It costs: {terms}.',
    offerFree: 'It doesn\'t cost anything.',
    offerNeeds: 'Before it\'s yours they want {needs}.',
    offerUntil: 'Tell {name} by {day}.',
    offerSt: { TAKEN: 'You took a night here.', PASSED: 'You told them no thanks.', LAPSED: 'You didn\'t answer in time, so the offer is gone.',
               DROPPED: 'You booked somewhere else, so this one went by.', GONE: 'Somebody else took those nights.' },
    take: 'take {night}',
    noThanks: 'no thanks',
    bookedHead: 'Booked',
    bookedLine: '{night} at {room}. The night is yours.',
    heldLine: '{night} at {room}. They\'re keeping it for you until you have what they asked for.',
    tell: 'tell them it\'s on',
    tellL: 'Tell {band} the date and the room, with the deal they asked for',
    changeDeal: 'change the deal',
    toldLine: 'They\'ll answer overnight. Next: build the bill in your notebook.',
    doneLine: '{band} are on. Build the rest of the bill in your notebook.',
    playedHead: 'Played',
    playedLine: '{band} played {night} at {room}. That one is done.',
    playedLineNoRoom: '{band} played {night}. That one is done.',
    playedOffer: 'That night has come and gone, so there is nothing left to answer here.',
    soonLine: 'It\'s too soon to ask about {nights}. A show needs at least {days} days to come together, so pick a later night.',
    soonAll: 'Those nights are too close now. A show needs at least {days} days to come together.',
    tellNo: 'tell them it won\'t work', tellNoL: 'Tell {band} it won\'t work, with a short no',
    pickNight: 'pick another night', pickNightL: 'Open your shows and pick another night for this show',
    tickFirst: 'Tick a night first.',
    roomNoNight: 'None of those nights are open here. Try another room.',
    soonDate: 'too soon',
    calLook: 'This is what they have open. There\'s nothing to ask them right now.',
    openNotebook: 'open the notebook',
    promise: 'I\'ll get you on something',
    promiseL: 'Tell {band} you\'ll put them on a show soon',
    promised: 'You told {band} you\'d get them on something.',
    warnBtn: 'tell the other bookers',
    deal: 'deal',
    slip: 'Deal slip',
    guarantee: 'guarantee',
    less: 'five less', more: 'five more',
    sendOffer: 'send the offer',
    ifNobody: 'if nobody comes you owe',
    owedRoom: 'the room',
    breakEven: 'you break even at',
    paidN: '{n} paid',
    tone: 'How',
    tones: { SHORT: 'short', REASON: 'with a reason', LEAD: 'with a lead' },
    sendPass: 'send the pass',
    offerWait: 'You answer this one when it comes up, in the morning.',
    toShow: 'open the show',
    show: 'show',
    queued: 'goes out tonight',
    sent: 'sent, waiting',
    you: 'you',
    toWho: 'to {name}:',
    signals: 'What you notice',
    phone: 'Phone',
    heroGo: 'answer them',
    heroAll: 'show all'
  };

  /* SPEC?: 05-interface 4.4 names the filters, Mail.inbox filters by MSG kind; the filter-to-kind mapping is ours. */
  var TABS = [['ALL', 'ALL'], ['NEEDS', 'NEEDS'], ['WAITING', 'WAITING'], ['TOURS', 'REQUEST'], ['SWAPS', 'CONTACT'], ['LOCALS', 'BAND'], ['ROOMS', 'ROOM'], ['SCENE', 'SCENE']];
  var OPEN = { NEW: 1, REPLIED: 1, NEGOTIATING: 1 };
  var CHECKS = ['LISTEN', 'PAGE', 'AROUND'];
  var T = '#141413', W = '#f4f2ea';
  /* the photos' copy stock: the flyers' papers (css/finish.css --pp-blue, --pp-green, --pp-salmon, --pp-buff) */
  var STOCK = ['#c2d0dc', '#cde3bd', '#e4b49b', '#eadbc7'];
  /* the glass inside the phone's cut-out body: css/cu-phone.css .ph-glass, in phone units */

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function C() { return SB.UI.C; }
  function K() { return SB.DeskKit; }
  function L(key, ctx) { return SB.text.label('ui.inbox.' + key, ctx); }
  function has(key) { try { return SB.text.has('strings.' + key) || SB.text.has(key); } catch (e) { return false; } }
  function word(key, fb, ctx) { return has(key) ? SB.text.label(key, ctx) : (fb === undefined ? '' : fb); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'inbox', String(e && e.message)); return fb; } }
  function f1(n) { return Math.round(n * 10) / 10; }
  function money(n) { return safe(function () { return SB.text.money(n); }, '$' + n); }
  function ink(name) { return K().ink(name); }
  function up(s) { return String(s == null ? '' : s).toUpperCase(); }
  /* a day to answer by, said the way a person says it: the weekday inside the week ("Friday"), the date past it */
  function dayWord(s, d) {
    var t = s && s.clock && num(s.clock.day) ? s.clock.day : null;
    return t !== null && d - t >= 0 && d - t <= 6 ? SB.time.fmt(d, 'dow') : SB.time.fmt(d, 'short');
  }

  /* ------------------------------------------------------------------ */
  /* the copier: every picture on the phone goes through the desk's toner pass                                     */
  /* ------------------------------------------------------------------ */

  var COPIES = {}, PEND = {}, NCOPY = 0;

  function svgDoc(inner, w, ht) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + ht + '" viewBox="0 0 ' + w + ' ' + ht + '" focusable="false">' + K().defs() + inner + '</svg>';
  }
  /* the kit numbers its clip paths; the same drawing must find its copy again */
  function copyKey(mk) { return mk.replace(/\b(?:pc|ph|dk)\d+\b/g, '~'); }
  function put(el, url, w, ht) { el.innerHTML = '<img src="' + url + '" width="' + w + '" height="' + ht + '" alt="" draggable="false">'; }
  /* px in one phone unit (--p, 1.25 stage units), and how fine the copier has to raster to stay sharp at that size */
  function pxPerP() { return (SB.UI.unit ? SB.UI.unit() : 0.8) * 1.25; }
  function copyRes() { return Math.max(1, Math.min(4, Math.round(pxPerP() * ((typeof window !== 'undefined' && window.devicePixelRatio) || 1) * 4) / 4)); }
  /* an SVG drawn as an image cannot reach the page's fonts: the copier's copy carries the shipped faces itself */
  function withFonts(mk) { var st = SB.Finish && SB.Finish.fontStyle ? SB.Finish.fontStyle(mk) : '', i = mk.indexOf('>'); return st && i > 0 ? mk.slice(0, i + 1) + st + mk.slice(i + 1) : mk; }

  /** copyInto(el, markup, w, ht): show the SVG now, then the photocopied raster of it when the copier is done. */
  function copyInto(el, mk, w, ht) {
    var d = typeof document !== 'undefined' ? document : null, key, url, im, res;
    if (!d || typeof Image === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL || typeof window === 'undefined') return;
    res = copyRes();
    key = copyKey(mk) + '@' + res;
    if (COPIES[key]) { put(el, COPIES[key], w, ht); return; }
    if (PEND[key]) { PEND[key].push(el); return; }
    PEND[key] = [el];
    try { url = URL.createObjectURL(new Blob([withFonts(mk)], { type: 'image/svg+xml' })); } catch (e) { delete PEND[key]; return; }
    im = new Image();
    im.onload = function () {
      var waiting = PEND[key] || [], c = null, sc = res;
      delete PEND[key];
      try {
        c = K().copyCanvas(Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(ht * sc)));
        c.ctx.drawImage(im, 0, 0, c.cv.width, c.cv.height);
      } catch (e) { c = null; }
      try { URL.revokeObjectURL(url); } catch (e) { /* fine */ }
      if (!c) return;
      K().photocopyAsync(c.ctx, c.cv.width, c.cv.height, 'ph' + w + 'x' + ht + ':' + key.length, { px: sc, streaks: w > 300 ? 2 : 0, amp: 0.13 }, function (ok) {
        if (!ok) return;
        K().copyUrl(c.cv, function (out) {
          if (!out) return;
          if (NCOPY > 500) { Object.keys(COPIES).forEach(function (k) { K().dropUrl(COPIES[k]); }); COPIES = {}; NCOPY = 0; }
          COPIES[key] = out; NCOPY += 1;
          waiting.forEach(function (x) { put(x, out, w, ht); });
        });
      });
    };
    im.onerror = function () { delete PEND[key]; try { URL.revokeObjectURL(url); } catch (e) { /* fine */ } };
    im.src = url;
  }

  /** pic(inner, w, ht, o): a drawing (SVG markup in a w by ht box) as a photocopied picture. o.cls, o.label (else hidden). */
  function pic(inner, w, ht, o) {
    o = o || {};
    w = Math.ceil(w); ht = Math.ceil(ht);
    /* drawn in phone units: shown at w by ht --p whatever the window, so it keeps its place on the stage */
    var mk = svgDoc(inner, w, ht),
        el = h('span', { class: 'ph-pic' + (o.cls ? ' ' + o.cls : ''), html: mk, role: o.label ? 'img' : null, aria: o.label ? { label: o.label } : { hidden: 'true' },
                         style: { width: 'calc(var(--p, 1px) * ' + w + ')', aspectRatio: w + ' / ' + ht } });
    copyInto(el, mk, w, ht);
    return el;
  }

  /* ------------------------------------------------------------------ */
  /* lettering and marks                                                  */
  /* ------------------------------------------------------------------ */

  /** marker capitals, jagged and filled, as their own picture */
  function mk(text, size, o) {
    o = o || {};
    var k = K(), t = String(text), w = k.markerWidth(t, size), max = o.max || 0, pad = Math.ceil(size * 0.3) + 4;
    if (max && w > max) w = max;
    return pic(k.marker(t, pad, size * 1.1 + 2, size, { fill: o.fill || T, maxWidth: max || undefined, seed: o.seed, halo: o.halo, haloW: 6 }), w + pad * 2, size * 1.45 + 4, { cls: 'ph-mk' + (o.cls ? ' ' + o.cls : '') });
  }
  /** cut-out ransom letters in black bars and paper chips */
  function rn(text, size, o) {
    o = o || {};
    var k = K(), w = k.ransomWidth(text, size);
    return pic(k.ransom(text, 6, size * 1.05 + 4, size, { seed: o.seed, stock: o.stock || 'goldenrod' }), w + 18, size * 1.5 + 8, { cls: 'ph-rn' });
  }

  /** the city's hot ink: only for what needs the player now (2b) */
  function hotInk() {
    var s = SB.UI.game ? SB.UI.game() : null, p = null;
    try { p = s ? SB.Cities.pack(s) : null; } catch (e) { p = null; }
    return K().ink(p && p.style && p.style.cityInks ? p.style.cityInks[0] : 'fireRed');
  }
  function lightInk(hex) { return hex === ink('fluorYellow') || hex === ink('mint') || hex === ink('lavender'); }
  /** "!!" and an arrow in hot marker, for a thing that needs you */
  function hotBang(seed) {
    var c = hotInk(), k = K();
    var bang = function (x, tilt) {
      return '<g transform="rotate(' + tilt + ' ' + x + ' 20)"><path d="M' + (x - 5) + ' 3L' + (x + 6) + ' 2L' + (x + 2) + ' 27L' + (x - 2) + ' 27Z" fill="' + c + '"' + (lightInk(c) ? ' stroke="' + T + '" stroke-width="1.6"' : '') + '/>' +
             '<path d="M' + (x - 3) + ' 31H' + (x + 3.5) + 'V37H' + (x - 3) + 'Z" fill="' + c + '"' + (lightInk(c) ? ' stroke="' + T + '" stroke-width="1.6"' : '') + '/></g>';
    };
    return pic(k.arrow(2, 32, 24, 18, { seed: 'ha' + seed, stroke: c, sw: 4, head: 9, wob: 2 }) + bang(36, -6) + bang(50, 4), 62, 42, { cls: 'ph-bang' });
  }
  /** an Identity SVG (a band mark or a person stamp) nested at x, y, scaled to size s from its own size n */
  function nest(svgStr, x, y, s, n) {
    var m = String(svgStr || '').replace(/<title>[\s\S]*?<\/title>/g, '').replace(/ role="img"/, '').replace(/ aria-label="[^"]*"/, '').replace('<svg', '<svg x="0" y="0"');
    return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + f1(s / n * 100) / 100 + ')" style="color:' + T + '">' + m + '</g>';
  }
  /** a mark as a die-cut sticker: hard shadow, white scissor edge */
  function markPic(svgStr, n, size, seed) {
    var k = K();
    return pic(k.sticker({ rect: [5, 5, size, size] }, nest(svgStr, 5, 5, size, n), { seed: 'mk' + seed, edge: 3 }), size + 16, size + 18, { cls: 'ph-markpic' });
  }

  /* ------------------------------------------------------------------ */
  /* toner drawings                                                       */
  /* ------------------------------------------------------------------ */

  function P(cx, cy, sc) { return function (x, y) { return f1(cx + x * sc) + ' ' + f1(cy + y * sc); }; }

  /** head(cx, cy, sc, seed, faint): a xeroxed punk at a show: head and shoulders in toner, a haircut; faint ones are
   *  a halftone screen (the part of a range you are not sure of). No faces. */
  function head(cx, cy, sc, seed, faint, col) {
    var r = K().rng('hd' + seed), look = Math.floor(r.next() * 5), p = P(cx, cy, sc), fill = faint ? 'url(#dk-ht2)' : (col || T), out = '',
        edge = faint ? ' stroke="' + T + '" stroke-width="' + f1(0.7 * sc) + '" stroke-opacity=".7"' : '';
    out += '<path d="M' + p(-9, 16) + 'L' + p(-8.5, 8.5) + 'L' + p(-3, 5.5) + 'L' + p(3, 5.5) + 'L' + p(8.5, 8.5) + 'L' + p(9, 16) + 'Z" fill="' + fill + '"' + edge + '/>';
    out += '<path d="M' + p(-4.5, -5) + 'L' + p(-5.6, 0) + 'L' + p(-4, 4.6) + 'L' + p(0, 6) + 'L' + p(4, 4.6) + 'L' + p(5.6, 0) + 'L' + p(4.5, -5) + 'L' + p(0, -6.6) + 'Z" fill="' + fill + '"' + edge + '/>';
    if (look === 0) out += '<path d="M' + p(-2, -5.5) + 'L' + p(-1.2, -13) + 'L' + p(0, -7) + 'L' + p(1.2, -14) + 'L' + p(2.2, -5.5) + 'Z" fill="' + fill + '"/>';
    else if (look === 1) out += '<path d="M' + p(-5.8, -1.5) + 'L' + p(-5.2, -7.5) + 'L' + p(0, -9.5) + 'L' + p(5.2, -7.5) + 'L' + p(5.8, -1.5) + 'Z" fill="' + fill + '"/>';
    else if (look === 2) out += '<path d="M' + p(-5.4, -4) + 'L' + p(-7, 11) + 'L' + p(-3.6, 9) + 'L' + p(-3.8, 0) + 'Z M' + p(5.4, -4) + 'L' + p(7, 11) + 'L' + p(3.6, 9) + 'L' + p(3.8, 0) + 'Z" fill="' + fill + '"/>';
    else if (look === 3) out += '<path d="M' + p(-4.5, -4) + 'L' + p(-8, -10) + 'L' + p(-2, -6) + 'L' + p(0, -13) + 'L' + p(2, -6) + 'L' + p(8, -10) + 'L' + p(4.5, -4) + 'Z" fill="' + fill + '"/>';
    if (!faint && !col) out += '<path d="M' + p(-4, -3) + 'L' + p(-4.8, 1) + 'L' + p(-3, 3.6) + 'Z" fill="' + W + '"/><path d="M' + p(-7.6, 10) + 'L' + p(-6.8, 15.6) + 'L' + p(-5, 15.6) + 'Z" fill="' + W + '" fill-opacity=".8"/>';
    return out;
  }

  /** crowd(solid, faint, seed, cols): heads in staggered rows; the faint ones are halftone. Returns [inner, w, h]. */
  function crowd(solid, faint, seed, cols) {
    var total = Math.max(1, solid + faint), rows = Math.ceil(total / cols), w = cols * 16 + 18, ht = rows * 17 + 22, out = '', i, x, y;
    for (i = total - 1; i >= 0; i--) {
      if (i >= solid + faint) continue;
      x = 11 + (i % cols) * 16 + (Math.floor(i / cols) % 2 ? 7 : 0); y = 12 + Math.floor(i / cols) * 17;
      out += head(x, y, 0.85, seed + i, i >= solid);
    }
    return [out, w, ht];
  }

  /** clock(cx, cy, r, hours): a clock face with one fat toner tick per hour the thing takes */
  function clock(cx, cy, r, hours, seed) {
    var k = K(), out = k.circle(cx, cy, r, { seed: seed + 'f', fill: W, sw: Math.max(2, r / 4.5), wob: 0.6 }), i, a, a2;
    for (i = 0; i < Math.max(0, Math.min(12, hours)); i++) {
      a = (i * 30 - 96) * Math.PI / 180; a2 = (i * 30 - 84) * Math.PI / 180;
      out += '<path d="M' + f1(cx) + ' ' + f1(cy) + 'L' + f1(cx + Math.cos(a) * r * 0.9) + ' ' + f1(cy + Math.sin(a) * r * 0.9) + 'L' + f1(cx + Math.cos(a2) * r * 0.9) + ' ' + f1(cy + Math.sin(a2) * r * 0.9) + 'Z" fill="' + T + '"/>';
    }
    out += '<path d="M' + f1(cx) + ' ' + f1(cy) + 'L' + f1(cx) + ' ' + f1(cy - r * 0.6) + 'M' + f1(cx) + ' ' + f1(cy) + 'L' + f1(cx + r * 0.45) + ' ' + f1(cy + r * 0.12) +
           '" stroke="' + T + '" stroke-width="' + f1(Math.max(1.6, r / 6)) + '" stroke-linecap="square"/>';
    return out;
  }

  /** glyph(kind, s): a small toner drawing in an s by s box, as if photocopied from a snapshot and cut out */
  function glyph(kind, s, sd) {
    var k = K(), c = s / 2, q = function (v) { return f1(v * s); }, out = '', seed = 'g' + kind + (sd || '');
    switch (kind) {
      case 'LISTEN':
        out = '<circle cx="' + q(0.5) + '" cy="' + q(0.5) + '" r="' + q(0.46) + '" fill="' + T + '"/>' +
              '<circle cx="' + q(0.5) + '" cy="' + q(0.5) + '" r="' + q(0.37) + '" fill="none" stroke="' + W + '" stroke-width="' + f1(s / 60) + '" stroke-opacity=".7"/>' +
              '<circle cx="' + q(0.5) + '" cy="' + q(0.5) + '" r="' + q(0.29) + '" fill="none" stroke="' + W + '" stroke-width="' + f1(s / 70) + '" stroke-opacity=".6"/>' +
              k.dots('M' + q(0.2) + ' ' + q(0.16) + 'L' + q(0.42) + ' ' + q(0.07) + 'L' + q(0.5) + ' ' + q(0.5) + 'Z', 3, { white: true }) +
              '<circle cx="' + q(0.5) + '" cy="' + q(0.5) + '" r="' + q(0.15) + '" fill="' + W + '"/><circle cx="' + q(0.5) + '" cy="' + q(0.5) + '" r="' + q(0.03) + '" fill="' + T + '"/>' +
              k.scrawl(q(0.4), q(0.47), q(0.2), { seed: seed, sw: 1, amp: 1 });
        break;
      case 'CLIP':
        out = '<path d="M' + q(0.3) + ' ' + q(0.2) + 'L' + q(0.5) + ' ' + q(0.32) + 'L' + q(0.68) + ' ' + q(0.12) + '" stroke="' + T + '" stroke-width="' + f1(s / 26) + '" fill="none"/>' +
              k.rect(q(0.06), q(0.3), q(0.88), q(0.6), { seed: seed, fill: T, sw: 0, wob: 0.5 }) +
              '<path d="M' + q(0.13) + ' ' + q(0.37) + 'H' + q(0.7) + 'V' + q(0.83) + 'H' + q(0.13) + 'Z" fill="' + W + '"/>' + k.dotsRect(q(0.13), q(0.6), q(0.57), q(0.23), 2) +
              '<path d="M' + q(0.33) + ' ' + q(0.47) + 'L' + q(0.53) + ' ' + q(0.6) + 'L' + q(0.33) + ' ' + q(0.73) + 'Z" fill="' + T + '"/>' +
              '<circle cx="' + q(0.82) + '" cy="' + q(0.47) + '" r="' + q(0.05) + '" fill="' + W + '"/><circle cx="' + q(0.82) + '" cy="' + q(0.68) + '" r="' + q(0.05) + '" fill="' + W + '"/>';
        break;
      case 'HISTORY':
        out = k.rect(q(0.1), q(0.12), q(0.56), q(0.74), { seed: seed + 'a', fill: W, sw: 2, rot: -10, wob: 0.5 }) +
              k.rect(q(0.32), q(0.08), q(0.56), q(0.76), { seed: seed + 'b', fill: W, sw: 2.2, rot: 6, wob: 0.5 }) +
              '<g transform="rotate(6 ' + q(0.6) + ' ' + q(0.46) + ')"><path d="M' + q(0.38) + ' ' + q(0.16) + 'H' + q(0.82) + 'V' + q(0.34) + 'H' + q(0.38) + 'Z" fill="' + T + '"/>' +
              k.dotsRect(q(0.38), q(0.4), q(0.44), q(0.2), 3) + k.scrawl(q(0.4), q(0.68), q(0.38), { seed: seed + 's', sw: 1.4 }) + k.scrawl(q(0.4), q(0.76), q(0.3), { seed: seed + 't', sw: 1.4 }) + '</g>';
        break;
      case 'ASK_BOOKER':
        out = k.rect(q(0.06), q(0.22), q(0.88), q(0.58), { seed: seed, fill: W, sw: 2.4, wob: 0.5 }) +
              '<path d="M' + q(0.07) + ' ' + q(0.24) + 'L' + q(0.5) + ' ' + q(0.56) + 'L' + q(0.93) + ' ' + q(0.24) + '" stroke="' + T + '" stroke-width="' + f1(s / 24) + '" fill="none"/>' +
              '<path d="M' + q(0.7) + ' ' + q(0.28) + 'H' + q(0.88) + 'V' + q(0.46) + 'H' + q(0.7) + 'Z" fill="' + T + '"/>' + k.dotsRect(q(0.72), q(0.3), q(0.14), q(0.14), 2, { white: true });
        break;
      case 'ASK_AROUND':
        out = head(q(0.28), q(0.62), s / 44, seed + 'a') + head(q(0.66), q(0.66), s / 44, seed + 'b') +
              k.rect(q(0.42), q(0.04), q(0.52), q(0.26), { seed: seed + 'q', fill: W, sw: 2, wob: 0.5 }) +
              '<path d="M' + q(0.5) + ' ' + q(0.3) + 'L' + q(0.46) + ' ' + q(0.4) + 'L' + q(0.6) + ' ' + q(0.3) + 'Z" fill="' + T + '"/>' + k.scrawl(q(0.48), q(0.17), q(0.38), { seed: seed + 'w', sw: 1.3, amp: 1.4 });
        break;
      case 'MEAL':
        out = '<path d="M' + q(0.14) + ' ' + q(0.2) + 'L' + q(0.88) + ' ' + q(0.32) + 'L' + q(0.34) + ' ' + q(0.9) + 'Z" fill="' + T + '"/>' +
              '<path d="M' + q(0.14) + ' ' + q(0.2) + 'L' + q(0.88) + ' ' + q(0.32) + '" stroke="' + W + '" stroke-width="' + f1(s / 14) + '" stroke-dasharray="' + f1(s / 10) + ' ' + f1(s / 30) + '"/>' +
              '<circle cx="' + q(0.42) + '" cy="' + q(0.42) + '" r="' + q(0.06) + '" fill="' + W + '"/><circle cx="' + q(0.6) + '" cy="' + q(0.42) + '" r="' + q(0.05) + '" fill="' + W + '"/><circle cx="' + q(0.42) + '" cy="' + q(0.64) + '" r="' + q(0.05) + '" fill="' + W + '"/>';
        break;
      case 'FLOOR':
        out = k.rect(q(0.06), q(0.34), q(0.88), q(0.44), { seed: seed, fill: T, sw: 0, wob: 0.4 }) +
              k.hatch(q(0.32), q(0.36), q(0.6), q(0.4), { seed: seed + 'h', stroke: W, sw: 1.6, gap: s / 7 }) +
              k.rect(q(0.1), q(0.4), q(0.22), q(0.32), { seed: seed + 'p', fill: W, sw: 1.8, wob: 0.4 }) +
              k.marker('Z', q(0.62), q(0.26), s * 0.22, { seed: seed + 'z' }) + k.marker('Z', q(0.78), q(0.14), s * 0.16, { seed: seed + 'y' });
        break;
      case 'HEADS': out = head(q(0.22), q(0.5), s / 46, seed + 'a') + head(q(0.5), q(0.42), s / 44, seed + 'b') + head(q(0.78), q(0.52), s / 46, seed + 'c'); break;
      case 'VAN':
        out = '<path d="M' + q(0.04) + ' ' + q(0.72) + 'V' + q(0.3) + 'L' + q(0.1) + ' ' + q(0.22) + 'H' + q(0.7) + 'L' + q(0.86) + ' ' + q(0.42) + 'L' + q(0.96) + ' ' + q(0.48) + 'V' + q(0.72) + 'Z" fill="' + T + '"/>' +
              '<path d="M' + q(0.14) + ' ' + q(0.3) + 'H' + q(0.36) + 'V' + q(0.46) + 'H' + q(0.14) + 'Z M' + q(0.42) + ' ' + q(0.3) + 'H' + q(0.66) + 'V' + q(0.46) + 'H' + q(0.42) + 'Z M' + q(0.72) + ' ' + q(0.3) + 'L' + q(0.82) + ' ' + q(0.44) + 'H' + q(0.72) + 'Z" fill="' + W + '"/>' +
              '<circle cx="' + q(0.24) + '" cy="' + q(0.74) + '" r="' + q(0.1) + '" fill="' + T + '" stroke="' + W + '" stroke-width="' + f1(s / 26) + '"/><circle cx="' + q(0.76) + '" cy="' + q(0.74) + '" r="' + q(0.1) + '" fill="' + T + '" stroke="' + W + '" stroke-width="' + f1(s / 26) + '"/>';
        break;
      case 'KEY':
        out = '<circle cx="' + q(0.26) + '" cy="' + q(0.5) + '" r="' + q(0.2) + '" fill="' + T + '"/><circle cx="' + q(0.22) + '" cy="' + q(0.5) + '" r="' + q(0.07) + '" fill="' + W + '"/>' +
              '<path d="M' + q(0.4) + ' ' + q(0.44) + 'H' + q(0.94) + 'V' + q(0.56) + 'H' + q(0.88) + 'V' + q(0.68) + 'H' + q(0.8) + 'V' + q(0.56) + 'H' + q(0.74) + 'V' + q(0.64) + 'H' + q(0.66) + 'V' + q(0.56) + 'H' + q(0.4) + 'Z" fill="' + T + '"/>';
        break;
      case 'TICK': out = k.path([[q(0.14), q(0.5)], [q(0.4), q(0.8)], [q(0.9), q(0.12)]], { seed: seed, sw: s * 0.14, cap: 'square', wob: 0.6 }); break;
      case 'X': out = k.xout(q(0.18), q(0.18), q(0.64), q(0.64), { seed: seed, sw: s * 0.12 }); break;
      default: out = k.star(c, c, s * 0.8, { seed: seed });
    }
    return out;
  }
  function gpic(kind, s, sd, cls) { return pic(glyph(kind, s, sd), s, s, { cls: 'ph-glyph' + (cls ? ' ' + cls : '') }); }

  /** the phone itself: a xeroxed cut-out lying on the table, drawn at the size it is held */
  function shellSvg(w, ht) {
    var k = K(), e = 14, c = 30, pts = [[e + c, e], [w - e - c, e], [w - e, e + c], [w - e, ht - e - c], [w - e - c, ht - e], [e + c, ht - e], [e, ht - e - c], [e, e + c]], inner = '', out = '';
    out += '<path d="M' + (e - 6) + ' 150H' + (e + 4) + 'V202H' + (e - 6) + 'Z M' + (e - 6) + ' 222H' + (e + 4) + 'V252H' + (e - 6) + 'Z M' + (w - e - 4) + ' 180H' + (w - e + 6) + 'V250H' + (w - e - 4) + 'Z" fill="' + T + '" stroke="' + W + '" stroke-width="3"/>';
    inner += k.dots('M' + (e + c) + ' ' + e + 'L' + (e + c + 90) + ' ' + e + 'L' + e + ' ' + f1(ht * 0.42) + 'L' + e + ' ' + (e + c) + 'Z', 2, { white: true });
    inner += k.dots('M' + (w - e) + ' ' + f1(ht * 0.62) + 'L' + (w - e) + ' ' + f1(ht * 0.7) + 'L' + f1(w * 0.55) + ' ' + (ht - e) + 'L' + f1(w * 0.47) + ' ' + (ht - e) + 'Z', 1, { white: true });
    inner += k.dotsRect(w / 2 - 34, e + 20, 68, 7, 4, { white: true });
    inner += '<circle cx="' + f1(w / 2 + 52) + '" cy="' + (e + 24) + '" r="5" fill="none" stroke="' + W + '" stroke-width="1.6"/>';
    inner += '<path d="M' + f1(w / 2 - 40) + ' ' + (ht - e - 16) + 'H' + f1(w / 2 + 40) + '" stroke="' + W + '" stroke-width="4" stroke-opacity=".55"/>';
    return out + k.cutout(pts, inner, { seed: 'phshell', edge: 7 });
  }

  /** the crack across one corner of the glass: drawn over everything, taking no clicks */
  function crack() {
    var k = K(), out = '';
    out += k.path([[170, 0], [140, 22], [148, 40], [104, 66], [72, 70]], { seed: 'cr1', sw: 1.3, wob: 0.5 });
    out += k.path([[140, 22], [110, 16], [86, 28]], { seed: 'cr2', sw: 1, wob: 0.5 });
    out += k.path([[148, 40], [166, 64], [170, 96]], { seed: 'cr3', sw: 1, wob: 0.5 });
    return pic('<g opacity=".55">' + out + '</g>', 170, 100, { cls: 'ph-crack' });
  }

  /* ------------------------------------------------------------------ */
  /* the signs: one form per kind of thing (07-desk.md 2b)               */
  /* ------------------------------------------------------------------ */

  /** tab(key, label, onClick, o): a tear-off tab, the one sign for a choice or an action. o.icon (element), o.on,
   *  o.done (torn off), o.hot (needs you), o.big, o.n, o.sub, o.disabled, o.aria, o.pressed, o.role, o.checked, o.option. */
  function tab(key, label, onClick, o) {
    o = o || {};
    var hot = o.hot ? hotInk() : null;
    return h('button', { type: 'button', class: ['ph-tab', 'pz-hl', o.on ? 'is-on' : '', o.done ? 'is-done' : '', o.hot ? 'is-hot' : '', o.big ? 'is-big' : '', o.cls || ''],
                         data: { fk: 'tab-' + key, option: o.option, tut: o.tut, 'tut-ref': o.ref }, disabled: !!o.disabled, role: o.role || null,
                         aria: { pressed: o.role ? null : o.pressed, checked: o.checked, label: o.aria || label },
                         style: hot ? { '--hot': hot, '--hot-ink': lightInk(hot) ? T : W } : null, on: { click: onClick } }, [
      o.n ? h('span', { class: 'ph-tab-n', text: o.n }) : null,
      o.done ? gpic('TICK', 16, key, 'ph-tab-tick') : null,
      o.icon || null,
      h('span', { class: 'ph-tab-t', text: up(label) }),
      o.sub ? h('span', { class: 'ph-tab-sub', text: o.sub }) : null
    ]);
  }
  /** strip(key, text, onClick, aria): a label-maker strip, the one sign for "this opens something" */
  function strip(key, text, onClick, aria) {
    return h('button', { type: 'button', class: 'ph-strip ph-strip--btn pz-hl', data: { fk: key }, aria: { label: aria || text }, on: { click: onClick } }, up(text));
  }
  /** tickBox(key, label, on, glyphKind, onClick, radio): a drawn box to tick, with a typed label */
  function tickBox(key, label, on, dood, onClick, radio) {
    var k = K(), out = k.rect(4, 5, 22, 22, { seed: 'tb' + key, fill: W, sw: 2.6, wob: 0.7, over: 2.5 });
    if (on) out += k.path([[6, 15], [13, 25], [30, 2]], { seed: 'tk' + key, sw: 4.2, cap: 'square', wob: 0.8, stroke: ink('ballpointBlue') });
    return h('button', { type: 'button', class: 'ph-tick pz-hl' + (on ? ' is-on' : ''), data: { fk: 'tick-' + key }, role: radio ? 'radio' : 'checkbox', aria: { checked: on ? 'true' : 'false', label: label }, on: { click: onClick } }, [
      pic(out, 34, 32), dood ? gpic(dood, 30, key) : null, h('span', { class: 'ph-tick-t', text: label })
    ]);
  }
  function fringe(cls, label, kids, data) {
    var box = h('div', { class: 'ph-fringe' + (cls ? ' ' + cls : ''), role: 'group', aria: { label: label }, data: data || null }, kids);
    if (cls && /--filters/.test(cls)) rove(box);
    return box;
  }
  /* a row of toggles is one Tab stop; the arrow keys move along it (keyboard play, fix list 0.9) */
  function rove(box) {
    var bs = Array.prototype.slice.call(box.querySelectorAll('button')), at = null;
    bs.forEach(function (b) { if (!at && b.classList.contains('is-on')) at = b; });
    at = at || bs[0];
    function set(b) { bs.forEach(function (x) { x.setAttribute('tabindex', x === b ? '0' : '-1'); }); }
    set(at);
    box.addEventListener('focusin', function (e) { if (bs.indexOf(e.target) >= 0) set(e.target); });
    box.addEventListener('keydown', function (e) {
      var i = bs.indexOf(e.target), j;
      if (i < 0 || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End')) return;
      e.preventDefault();
      j = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : Math.max(0, Math.min(bs.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
      bs[j].focus();
    });
  }
  function kicker(text) { return h('p', { class: 'ph-k', text: up(text) }); }

  /* ------------------------------------------------------------------ */
  /* the screen                                                          */
  /* ------------------------------------------------------------------ */

  function mount(root, params) {
    var tab0 = 'ALL', convKey = null, view = 'list', draft = {}, alive = true, lastView = null, scrollMem = {}, ro = null;
    /* spec 15: the phone's two tabs (MESSAGES, THE FEED); a local show's room list opened from the notebook (no thread) */
    var stamped = null;     // the show just taken: its BOOKED stamp lands (once) on the next draw
    var pane = 'MSG', feedShow = null, feedApi = null, roomShow = null, drawn = false, feedAfter = false, viaFeed = false;

    function st() { return SB.UI.game(); }
    function act(fn) { return SB.UI.act(fn); }

    /* ---------------- conversations ---------------- */

    function keyOf(s, m) {
      var r = m.refs || {}, a = r.askId && s.asks ? s.asks[r.askId] : null;
      if (r.requestId) return 'q:' + r.requestId;
      if (a && a.requestId) return 'q:' + a.requestId;
      if (a && a.payload && a.payload.requestId) return 'q:' + a.payload.requestId;
      if (r.bandId) return 'b:' + r.bandId;
      return m.fromId != null ? 'p:' + m.fromId : 'n:' + (m.fromName || m.id);
    }
    function reqOfKey(s, key) { return key && key.indexOf('q:') === 0 && s.requests ? s.requests[key.slice(2)] || null : null; }
    function goneQ(q) { return !!q && !OPEN[q.status] && q.status !== 'ACCEPTED'; }

    function conversations(s, filter) {
      var all = safe(function () { return SB.Mail.inbox(s, 'ALL'); }, []), shown = filter === 'ALL' ? all : safe(function () { return SB.Mail.inbox(s, filter); }, []),
          by = {}, order = [], needIds = {}, needs = safe(function () { return SB.Mail.needsYou(s); }, []);
      needs.forEach(function (n) { if (n.k === 'REQUEST') needIds['q:' + n.id] = 1; });
      all.forEach(function (m) {
        var k = keyOf(s, m);
        if (!by[k]) by[k] = { key: k, msgs: [], unread: false, needs: false, req: reqOfKey(s, k) };
        by[k].msgs.push(m);
        if (!m.read) by[k].unread = true;
      });
      shown.forEach(function (m) { var k = keyOf(s, m); if (order.indexOf(k) < 0) order.push(k); });
      return order.map(function (k, i) {
        var c = by[k];
        c.last = c.msgs[0];
        c.msgs = c.msgs.slice().reverse();
        c.needs = c.req ? !!needIds[k] : c.msgs.some(function (m) { return m.needs; });
        c.gone = goneQ(c.req);
        c.ord = i;
        return c;
      }).sort(function (a, b) { return (b.needs ? 1 : 0) - (a.needs ? 1 : 0) || a.ord - b.ord; });   // the thread that needs an answer sits on top
    }
    function convOf(s, key) { return conversations(s, 'ALL').filter(function (c) { return c.key === key; })[0] || null; }

    function bandFor(s, c) {
      var id = c.req ? c.req.bandId : null, i;
      if (!id) for (i = 0; i < c.msgs.length; i++) if (c.msgs[i].refs && c.msgs[i].refs.bandId) { id = c.msgs[i].refs.bandId; break; }
      return id && s.bands && s.bands[id] ? s.bands[id] : null;
    }
    /** the conversation's mark as a die-cut sticker: the band's mark for a band, the person's stamp for a person */
    function avatar(s, c, size) {
      var b = bandFor(s, c), m = c.last || c.msgs[c.msgs.length - 1] || {}, p = m.fromId != null && s.people ? s.people[m.fromId] : null;
      if (c.req && b) return markPic(SB.Identity.bandMark({ id: b.id, name: b.name, genre: b.genre }, 20), 20, size, b.id);
      if (p) return markPic(SB.Identity.personStamp({ id: p.id, first: p.first, last: p.last, instrument: p.instrument }, 40), 40, size, p.id);
      if (b) return markPic(SB.Identity.bandMark({ id: b.id, name: b.name, genre: b.genre }, 20), 20, size, b.id);
      return pic(K().sticker({ rect: [5, 5, size, size] }, K().cat(5 + size / 2, 7 + size / 2, size * 0.8, { seed: 'av' + c.key }), { seed: 'avs' + c.key, edge: 3 }), size + 16, size + 18, { cls: 'ph-markpic' });
    }
    function nameOf(s, c) {
      var m = c.last || {}, b = bandFor(s, c), p = m.fromId != null && s.people ? s.people[m.fromId] : null;
      /* a request's thread is always the band's, whoever sent its latest message (the ask-around answer comes from a friend) */
      if (c.key && c.key.indexOf('q:') === 0 && (b || (c.req && c.req.bandName))) return b ? b.name : c.req.bandName;
      /* one name per person, whatever the message was filed under (a host's text is not "THE FAIRFIELD CARPORT"): the first and last name */
      if (p && p.first && !(c.req && b)) return p.first + (p.last ? ' ' + p.last : '');
      return m.fromName || (b ? b.name : '');
    }

    function openConv(key, v) {
      var s = st(), c = convOf(s, key), unread;
      convKey = key; draft = {};
      view = v || (c && c.req && !c.gone ? 'page' : 'chat');
      unread = c ? c.msgs.filter(function (m) { return !m.read; }).map(function (m) { return m.id; }) : [];
      if (unread.length) act(function (x) { unread.forEach(function (id) { SB.Mail.markRead(x, id); }); return { ok: true }; });
      render();
    }
    function toList() { view = 'list'; convKey = null; roomShow = null; draft = {}; render(); }

    /* ---------------- render ---------------- */

    /* the body is drawn in phone units (460 wide); only its height can differ, and the copier's grain follows the window */
    function drawShell(phone, shell) {
      var w = phone.offsetWidth || 460, ht = phone.offsetHeight || 752, hp = Math.round(ht / (w / 460)), key = hp + '@' + copyRes();
      if (shell.getAttribute('data-size') === key) return;
      shell.setAttribute('data-size', key);
      SB.UI.clear(shell);
      shell.appendChild(pic(shellSvg(460, hp), 460, hp));
    }

    /* the moves (js/ui/finish.js): the rows slap down one after another when the list is new or filtered, a new page in
       the phone tears across, and the count of who needs an answer is stamped on and counted up */
    var animKey = null, lastNeed = 0;
    function moves(phone, body, same, first) {
      var F = SB.Finish, hero, n, rows, key = view + ':' + tab0;
      if (!F) return;
      F.scrollbar(body);
      if (!same && !first) F.move(body, 'wipe');
      if (view === 'list' && key !== animKey) {
        rows = Array.prototype.slice.call(body.querySelectorAll('.ph-convs > li'));
        F.stagger(rows, first ? 3 : 0);
        rows.forEach(function (li) { li.classList.add('mv-slap'); });
      }
      animKey = key;
      hero = phone.querySelector('.ph-hero-need');
      if (hero) {
        n = parseInt(hero.getAttribute('data-n'), 10) || 0;
        if (n !== lastNeed) {
          F.move(hero, 'stamp', { delay: first ? 220 : 0, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5, el: hero } });
          F.countUp(hero.querySelector('.ph-hn-n'), n, { from: first ? 0 : lastNeed, delay: (first ? 220 : 0) + 83 });
        }
        lastNeed = n;
      } else lastNeed = 0;
    }

    function render() {
      var s = st(), a = (typeof document !== 'undefined') ? document.activeElement : null, fk = a && a.getAttribute ? a.getAttribute('data-fk') : null,
          old = root.querySelector ? root.querySelector('.ph-body') : null, c = null, body, el, phone, shell, same, glass;
      if (!alive) return;
      drawn = true;
      if (old && lastView) scrollMem[lastView + (convKey || '')] = old.scrollTop;
      if (ro) { try { ro.disconnect(); } catch (e) { /* fine */ } ro = null; }
      if (pane !== 'FEED') dropFeed();       // the feed stays mounted across redraws: an open post stays open (and its read is not acted again)
      SB.UI.clear(root);
      if (!s) { root.appendChild(C().Empty({})); return; }
      if (pane === 'FEED') { view = 'list'; convKey = null; roomShow = null; }
      if (view !== 'list') { c = convOf(s, convKey); if (!c && !(view === 'rooms' && roomShow && s.shows && s.shows[roomShow])) { view = 'list'; convKey = null; roomShow = null; } }
      if (c && view === 'page' && !c.req) view = 'chat';
      var mode = pane === 'FEED' ? 'feed' : view, top = mode === 'list' || mode === 'feed';
      same = lastView === mode;
      shell = h('div', { class: 'ph-shell', aria: { hidden: 'true' } });
      glass = h('div', { class: 'ph-glass ph--' + mode }, [
        statusBar(s),
        top ? paneTabs(s) : (c ? convHead(s, c) : roomsHead()),
        body = h('div', { class: 'ph-body', tabindex: '-1' }, mode === 'feed' ? feedBody(s) : (mode === 'list' ? listView(s) : (view === 'chat' ? chatView(s, c) : (view === 'page' ? pageView(s, c) :
          (view === 'rooms' ? safe(function () { return roomsView(s, roomCtx(s, c)); }, null) : passView(s, c)))))),
        top || view === 'rooms' ? null : safe(function () { return dock(s, c); }, null),
        crack()
      ]);
      phone = h('div', { class: 'ph-phone', role: 'region', aria: { label: L('phone') } }, [shell, glass, mode === 'list' ? heroNeed(s) : null]);
      root.appendChild(h('div', { class: 'ph' }, phone));
      drawShell(phone, shell);
      safe(function () { moves(phone, body, same, lastView === null); });
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(function () { if (alive) drawShell(phone, shell); });
        try { ro.observe(phone); } catch (e) { /* fine */ }
      }
      if (same && scrollMem[mode + (convKey || '')]) body.scrollTop = scrollMem[mode + (convKey || '')];
      lastView = mode;
      el = fk ? safe(function () { return root.querySelector('[data-fk="' + fk + '"]'); }, null) : null;
      if (!el && !same) el = root.querySelector('[data-fk="back"]') || root.querySelector('[data-fk="tab-f' + tab0 + '"]');
      if (el && el.focus && (fk || !same)) { try { el.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
    }

    /* ---------------- the two tabs: MESSAGES and THE FEED (spec 15 section 11) ---------------- */

    function paneTabs(s) {
      var fresh = SB.Feed && SB.Feed.fresh ? safe(function () { return !!SB.Feed.fresh(s); }, false) : false;
      return h('div', { class: 'fp-panes', role: 'tablist', aria: { label: L('tabsL') } }, [
        paneTab('MSG', L('tabMessages'), 'tab-messages', false),
        paneTab('FEED', L('tabFeed'), 'tab-feed', fresh)
      ]);
    }
    function paneTab(k, label, tut, dot) {
      var on = pane === k;
      return h('button', { type: 'button', class: ['fp-pane', 'pz-hl', on ? 'is-on' : ''], role: 'tab', data: { fk: 'pane-' + k, tut: tut },
                           aria: { selected: on ? 'true' : 'false', label: label + (dot ? ', ' + L('feedNew') : '') },
                           on: { click: function () {
                             if (pane === k) return;
                             if (k === 'MSG' && viaFeed && SB.UI.go) { SB.UI.go('inbox', {}); return; }   // the feed route: MESSAGES is the inbox route
                             pane = k; view = 'list'; convKey = null; roomShow = null; draft = {}; render(); } } }, [
        h('span', { class: 'fp-pane-t', text: up(label) }),
        dot ? h('span', { class: 'fp-dot', aria: { hidden: 'true' } }) : null
      ]);
    }
    function dropFeed() {
      if (feedApi && typeof feedApi.unmount === 'function') safe(function () { feedApi.unmount(); });
      feedApi = null; feedHost = null; feedKey = null;
    }
    /* the feed is another builder's (js/ui/screens/feed.js): mounted here when it is there, once; a redraw of the phone
       updates it in place */
    var feedHost = null, feedKey = null;
    function feedBody(s) {
      var host, key = String(feedShow) + '|' + feedAfter;
      if (feedApi && feedHost && feedKey === key && typeof feedApi.update === 'function') { safe(function () { feedApi.update(); }); return feedHost; }
      dropFeed();
      host = feedHost = h('div', { class: 'fp-feed' }); feedKey = key;
      if (SB.UI.feedView) feedApi = safe(function () { return SB.UI.feedView(host, { showId: feedShow, phone: true, after: feedAfter }) || null; }, null);
      if (!host.firstChild) host.appendChild(h('p', { class: 'ph-sys', text: L('feedNone') }));
      return host;
    }
    /* the room list opened for a show with no thread behind it (a local show, from the notebook) */
    function roomsHead() {
      return h('div', { class: 'ph-head' }, h('div', { class: 'ph-head-row' }, [
        strip('back', '« ' + L('backShort'), function () { toList(); }, L('back')),
        h('h2', { class: 'ph-head-name', aria: { label: L('roomsHead') } }, mk(up(L('roomsHead')), 19, { max: 260, seed: 'rh' }))
      ]));
    }

    function statusBar(s) {
      var k = K(), bars = '', i;
      for (i = 0; i < 4; i++) bars += '<path d="M' + (i * 6 + 2) + ' 14V' + (12 - i * 3) + 'H' + (i * 6 + 6) + 'V14Z" fill="' + T + '"/>';
      return h('div', { class: 'ph-status', aria: { hidden: 'true' } }, [
        h('span', { class: 'ph-status-day', text: num(s.clock && s.clock.day) ? up(SB.time.fmt(s.clock.day, 'short')) : '' }),
        pic(bars + k.rect(30, 3, 26, 11, { seed: 'bat', sw: 1.8, wob: 0.3, over: 1 }) + '<path d="M33 6H41V11H33Z" fill="' + T + '"/><path d="M57 6H60V11H57Z" fill="' + T + '"/>', 62, 16, { cls: 'ph-bat' })
      ]);
    }

    /* ---------------- the list ---------------- */

    /* the id of the player's show that still needs a room (a draft with none, still ahead), or null */
    function needRoomShow(s) {
      var id, x, best = null;
      for (id in (s.shows || {})) { x = s.shows[id]; if (x && x.status === 'DRAFT' && !x.roomId && num(x.day) && x.day > today(s) && (!best || x.day < s.shows[best].day)) best = id; }
      return best;
    }
    function listView(s) {
      var filter = TABS.filter(function (t) { return t[0] === tab0; })[0][1], list = conversations(s, filter);
      return [
        /* no "messages" label on a phone's messages: the heading is for screen readers only */
        h('h2', { class: 'ph-title ph-sr', text: L('title') }),
        /* the walkthrough: the outgoing booker's texts, pinned above the mail (js/ui/story.js) */
        SB.UI.story && SB.UI.story.phone ? safe(function () { return SB.UI.story.phone(s); }, null) : null,
        fringe('ph-fringe--filters', L('filters'), TABS.map(function (t) {
          var on = t[0] === tab0;
          return tab('f' + t[0], L('tabs.' + t[0]), function () { tab0 = t[0]; render(); }, { on: on, pressed: on ? 'true' : 'false', aria: L('tabsLong.' + t[0]), tut: t[0] === 'NEEDS' ? 'inbox-answer-filter' : null });
        })),
        list.length ? h('ul', { class: 'ph-convs', aria: { label: L('title') } }, list.map(function (c, i) { return row(s, c, i); }))
          : (tab0 === 'ROOMS' && needRoomShow(s)
            ? h('div', { class: 'ph-empty ph-empty--rooms' }, [pic(K().cat(50, 46, 70, { seed: 'zz', sleepy: true }), 100, 80), h('p', { class: 'ph-sys', text: L('noRoomWrote') }),
                tab('find-room-list', L('findRoom'), function () { roomShow = needRoomShow(st()); view = 'rooms'; convKey = null; draft.cal = null; render(); }, { hot: true, aria: L('findRoomL') })])
            : h('div', { class: 'ph-empty' }, [pic(K().cat(50, 46, 70, { seed: 'zz', sleepy: true }), 100, 80), h('p', { text: up(L('empty')) })]))
      ];
    }

    /* the one loud thing on the list: how many need an answer, on a torn scrap stamped across the phone. It is the
       "answer" filter too: pressing it shows just them, pressing it again shows everything. */
    function heroNeed(s) {
      var need = conversations(s, 'ALL').filter(function (c) { return c.needs; }).length, on = tab0 === 'NEEDS';
      if (!need) return null;
      return h('button', { type: 'button', class: 'ph-hero-need pz-paper pz-hl' + (on ? ' is-on' : ''), data: { fk: 'hero-need', n: String(need) },
                           aria: { label: L('needN', { n: need }) + '. ' + L(on ? 'heroAll' : 'heroGo'), pressed: on ? 'true' : 'false' },
                           on: { click: function () { tab0 = on ? 'ALL' : 'NEEDS'; render(); } } }, [
        h('span', { class: 'ph-hn-n', text: String(need) }),
        h('span', { class: 'ph-hn-t', text: L('needN', { n: '' }).replace(/^\s+|\s+$/g, '') }),
        h('span', { class: 'ph-hn-go', text: up(L(on ? 'heroAll' : 'heroGo')) })
      ]);
    }

    /* the day a thread that needs an answer must be answered by: its request's, else the newest message that names one */
    function answerBy(s, c) {
      var i, m;
      if (c.req && num(c.req.replyBy)) return c.req.replyBy;
      for (i = c.msgs.length - 1; i >= 0; i--) { m = c.msgs[i]; if (m.needs && num(m.replyBy)) return m.replyBy; }
      return null;
    }
    function row(s, c, i) {
      /* a " · " keeps to the word before it, so a wrapped preview never starts its second line with a lone dot */
      var m = c.last, name = nameOf(s, c), by = c.needs ? answerBy(s, c) : null, line = (m.subject && m.kind === 'REQUEST' ? m.subject : (m.body || m.subject || '')).replace(/\s+/g, ' ').replace(/ · /g, ' · ');
      return h('li', null, h('button', { type: 'button', class: ['ph-row', 'pz-paper', 'pz-hl', 'ph-cut' + (i % 3), c.unread ? 'is-unread' : '', c.gone ? 'is-gone' : '', c.needs ? 'is-needs' : ''], data: { fk: 'c-' + c.key, tut: c.req ? 'req-row' : null, 'tut-ref': c.req ? c.req.id : null },
        aria: { label: name + (c.needs ? ', ' + L('needs') : '') + (c.unread ? ', ' + L('unread') : '') }, on: { click: function () { openConv(c.key); } } }, [
        h('span', { class: 'ph-row-mark' }, avatar(s, c, 38)),
        h('span', { class: 'ph-row-mid' }, [
          h('span', { class: 'ph-strip', text: up(name) }),
          h('span', { class: 'ph-row-line', text: line }),
          by != null ? h('span', { class: 'ph-row-by', text: up(L('replyBy', { day: dayWord(s, by) })) }) : null
        ]),
        h('span', { class: 'ph-row-end' }, [
          num(m.day) ? h('span', { class: 'ph-row-day', text: up(SB.time.fmt(m.day, 'md')) }) : null,
          c.needs ? hotBang(c.key) : (c.unread ? h('span', { class: 'ph-unread', aria: { hidden: 'true' } }) : null)
        ])
      ]));
    }

    /* ---------------- a conversation's head ---------------- */

    /* ---- the photo attached to a text: a band's players (kit cut-outs) or the room (a drawn scene through the copier) ---- */
    var PLAYERS = [['singer-01', 'guitar-05', 'drums-01'], ['singer-03', 'bass-03', 'guitar-02'], ['singer-08', 'guitar-06', 'bass-02'], ['singer-05', 'bass-05', 'guitar-01'],
                   ['singer-07', 'guitar-04', 'drums-03'], ['singer-02', 'guitar-08', 'bass-01'], ['singer-09', 'guitar-07', 'drums-02'], ['singer-06', 'bass-04', 'guitar-03']];
    var ROOM_ART2 = { HOUSE: 'CARPORT_EMPTY', OUTDOOR: 'CARPORT_NIGHT', DIY: 'EMPTY_ROOM', HALL: 'EMPTY_ROOM', BAR: 'BAR_DOOR', CLUB: 'BAR_DOOR', SHOP: 'STOREFRONT', BIG: 'BAR_DOOR' };
    function hashOf(t) { var n = 0, i; t = String(t); for (i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) >>> 0; return n; }
    function roomFor(s, c) {
      var i, m, r, id, k;
      for (i = 0; i < c.msgs.length; i++) {
        m = c.msgs[i];
        if (m.refs && m.refs.showId && s.shows && s.shows[m.refs.showId] && s.shows[m.refs.showId].roomId && s.rooms && s.rooms[s.shows[m.refs.showId].roomId]) return s.rooms[s.shows[m.refs.showId].roomId];
      }
      m = c.last || c.msgs[c.msgs.length - 1] || {};
      if (m.fromId != null && s.rooms) for (k in s.rooms) { r = s.rooms[k]; id = r.ownerId != null ? r.ownerId : r.owner; if (id != null && id === m.fromId) return r; }
      return null;
    }
    function attachment(s, c) {
      var b = bandFor(s, c), room = b ? null : roomFor(s, c), KT = SB.UI.Kit, fig, cv, key, S = SB.Scenes;
      if (b && KT && KT.photo) {
        return h('div', { class: 'ph-attach ph-attach--band' }, KT.photo({ ids: PLAYERS[hashOf(b.id) % PLAYERS.length], w: 300, h: 168, unit: 'var(--p)', res: copyRes(), paper: STOCK[hashOf(b.id + 'p') % STOCK.length],
          tape: ['tl', 'tr'], rot: -1, caption: up(b.name) + (b.home ? ' / ' + up(b.home) : ''), seed: 'att' + b.id, alt: b.name }));
      }
      if (room && S && S.draw && typeof document !== 'undefined') {
        key = ROOM_ART2[room.kind] || 'EMPTY_ROOM';
        cv = document.createElement('canvas'); cv.width = 600; cv.height = 336; cv.className = 'ph-attach__c'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', room.name);
        safe(function () { S.draw(cv, key, { seed: 'att' + room.id, paper: 'canary', room: room.name, empty: room.open === false }); });
        fig = h('figure', { class: 'ph-attach__f' }, [KT && KT.tape ? KT.tape({ at: 'tl' }) : null, KT && KT.tape ? KT.tape({ at: 'tr' }) : null, cv,
          h('figcaption', { class: 'ph-attach__cap', text: up(room.name) })]);
        return h('div', { class: 'ph-attach ph-attach--room' }, fig);
      }
      return null;
    }

    function convHead(s, c) {
      var name = nameOf(s, c), showId = null, i, sub = view === 'rooms' || view === 'pass';
      for (i = 0; i < c.msgs.length; i++) if (c.msgs[i].refs && c.msgs[i].refs.showId && s.shows && s.shows[c.msgs[i].refs.showId]) showId = c.msgs[i].refs.showId;
      return h('div', { class: 'ph-head' }, [
        h('div', { class: 'ph-head-row' }, [
          strip('back', '« ' + (sub ? L(c.req ? 'pageShort' : 'chat') : L('backShort')), function () {
            if (sub) { view = c.req && !c.gone ? 'page' : 'chat'; draft.mode = null; render(); } else toList();
          }, sub ? L(c.req ? 'page' : 'chat') : L('back')),
          h('span', { class: 'ph-head-mark' }, avatar(s, c, 30)),
          h('h2', { class: 'ph-head-name', aria: { label: name } }, mk(up(name), 19, { max: 200, seed: 'hn' })),
          showId ? strip('show', L('show'), function () { SB.UI.go('show', { showId: showId }); }, L('toShow')) : null
        ]),
        c.req && !sub ? fringe('ph-fringe--views', L('page'), [segTab('page', 'pageShort', 'page'), segTab('chat', 'chat', 'chat')], { tut: 'req-tabs', 'tut-ref': c.req.id }) : null
      ]);
    }
    function segTab(v, key, longKey) {
      var on = view === v;
      return tab('seg-' + v, L(key), function () { view = v; render(); }, { on: on, pressed: on ? 'true' : 'false', aria: L(longKey) });
    }

    /* ---------------- the chat ---------------- */

    function chatView(s, c) {
      var q = c.req, rv = q ? safe(function () { return SB.Requests.view(s, q.id); }, null) : null, items = [], out = [], lastDay = null, d;
      c.msgs.forEach(function (m) { items.push({ who: 'them', day: num(m.day) ? m.day : 0, m: m }); });
      if (q) {
        if (s.mail && s.mail.extended && s.mail.extended[q.id]) {
          items.push({ who: 'me', day: s.mail.replied && num(s.mail.replied[q.id]) ? s.mail.replied[q.id] : (c.msgs[0] ? c.msgs[0].day : 0), text: safe(function () { var sh = showFor(s, q); return SB.text.line('requests.compose.INTERESTED', { day: sh && num(sh.day) ? SB.time.fmt(sh.day, 'dow') : '' }, null); }, ''), mark: 'sent' });
        }
        (q.offers || []).forEach(function (o) {
          if (o.by !== 'player') return;
          items.push({ who: 'me', day: o.day, text: (num(o.date) ? SB.time.fmt(o.date, 'short') + '. ' : '') + dealWords(o.deal || {}) + (o.deal && o.deal.lodging ? ', ' + L('lodging') : '') + (o.deal && o.deal.meal ? ', ' + L('meal') : '') + '.', mark: 'sent' });
        });
        safe(function () { return SB.Mail.waiting(s); }, []).forEach(function (a) {
          if (ofConv(s, c, a)) items.push({ who: 'me', day: num(a.sentDay) ? a.sentDay : s.clock.day, text: toWho(s, c, a) + (a.what || ''), mark: 'waiting' });
        });
      }
      items.sort(function (x, y) { return x.day - y.day || (x.who === 'them' ? -1 : 1); });
      items.forEach(function (it) {
        if (it.day !== lastDay) { out.push(h('p', { class: 'ph-daystamp' }, h('span', { text: up(SB.time.fmt(it.day, 'short')) }))); lastDay = it.day; }
        out.push(it.who === 'them' ? theirBubble(s, it.m, rv, c) : myBubble(it.text, it.mark));
        if (it.who === 'them') out = out.concat(safe(function () { return msgExtras(s, it.m, c); }, []) || []);
        if (it.who === 'them' && it === items[items.length - 1] || it.who === 'them' && items.slice(items.indexOf(it) + 1).every(function (z) { return z.who !== 'them'; })) {
          var qn = safe(function () { return questionNote(s, it.m, c); }, null);
          if (qn) out.push(qn);
        }
      });
      queuedFor(s, c).forEach(function (o) { out.push(myBubble(toWho(s, c, o) + (o.what || ''), 'queued')); });
      if (rv && rv.shortNotice) out.push(h('p', { class: 'ph-sys', text: rv.shortNotice }));
      if (q && queuedFor(s, c).some(function (o) { return o.action === 'PASS' || o.kind === 'PASS'; })) out.push(h('p', { class: 'ph-sys ph-passed', text: L('passedLine') }));
      if (goneQ(q)) out.push(h('p', { class: 'ph-sys', text: L('lapsed') }));
      d = decisionFor(s, c);
      if (d) out.push(decisionCard(d)); else if (offerMsg(c)) out.push(h('p', { class: 'ph-sys', text: L('offerWait') }));
      return h('div', { class: 'ph-thread', role: 'log', aria: { label: nameOf(s, c) } }, [safe(function () { return attachment(s, c); }, null)].concat(out));
    }

    /* once the band has played here (or the show fell through) the sentences that carried a tell are underlined, with the
     * lesson under the message. Before that the message reads as it always did. */
    function truthOut(s, q) {
      var id, x;
      if (!q) return false;
      for (id in (s.shows || {})) { x = s.shows[id]; if (x && x.requestId === q.id && (x.status === 'PLAYED' || x.status === 'CANCELLED')) return true; }
      return false;
    }
    function bodyText(s, m, c) {
      var q = c && c.req, body = m.body || m.text || m.subject || '', spans, at = 0, kids = [];
      if (m.noAnswer && !m.body) body = L('silentMsg', { who: m.fromName || L('vetBookerWho') });
      if (!q || m.kind !== 'REQUEST' || !m.body || !truthOut(s, q)) return h('p', { class: 'ph-bub-text', text: body });
      spans = (q.tellSpans || []).filter(function (x) { return x && num(x.from) && num(x.to) && x.from >= 0 && x.to > x.from && x.to <= m.body.length; })
        .sort(function (a, b) { return a.from - b.from; });
      spans.forEach(function (x) {
        if (x.from < at) return;
        if (x.from > at) kids.push(m.body.slice(at, x.from));
        kids.push(h('u', { class: 'ph-tell', text: m.body.slice(x.from, x.to) }));
        at = x.to;
      });
      if (at < m.body.length) kids.push(m.body.slice(at));
      return h('p', { class: 'ph-bub-text' }, kids);
    }
    function teachNote(s, q) {
      var T = SB.Content && SB.Content.requests && SB.Content.requests.templates, t = q && T ? T[q.template] : null;
      return irlScrap(t && t.teaches, true);
    }
    function irlScrap(line, compact) {
      var n = SB.UI.parts && SB.UI.parts.irl ? safe(function () { return SB.UI.parts.irl(line, compact ? { compact: true } : null); }, null) : null;
      return n || null;
    }
    function passedNote() {
      var a = SB.Content && SB.Content.irl && SB.Content.irl.answer;
      return irlScrap(a && a.PASSED && a.PASSED.line, true);
    }

    /* A band's practical question ("what time's load-in?", "where do we park?") with no reply button: the advance answers it.
     * Say so, and say what the host's rules are, because that is what reaches the band when it goes out (fix-list 2.9). */
    function questionNote(s, m, c) {
      var body = String(m.body || m.text || ''), sid = (m.refs && m.refs.showId) || null, show, adv = false, f = null, bits = [], t, id;
      if (m.needs || (m.kind !== 'BAND' && m.kind !== 'ROOM' && m.kind !== 'HELPER') || !/\?/.test(body) && !/\b(park|load-in|load in|where)\b/i.test(body)) return null;
      if (!sid) { (c && c.msgs || []).forEach(function (x) { if (!sid && x.refs && x.refs.showId) sid = x.refs.showId; }); }
      show = sid && s.shows ? s.shows[sid] : null;
      if (!show) return null;
      for (id in (s.jobs || {})) { var j = s.jobs[id]; if (j && j.showId === sid && j.type === 'ADVANCE' && j.status === 'DONE') adv = true; }
      f = show.roomId ? safe(function () { return SB.Rooms.facts(s, show.roomId); }, null) : null;
      if (f) {
        if (f.parking === 'street') bits.push(L('qPark'));
        if (f.neighbor === 'close') bits.push(L('qNeighbor'));
        if (typeof f.curfew === 'number') bits.push(L('qCurfew', { t: SB.time.clock(f.curfew) }));
      }
      t = adv ? L('qDone') : L('qAdvance');
      return h('p', { class: 'ph-sys ph-qnote', text: t + (bits.length ? ' ' + L('qRules', { rules: bits.join(' ') }) : '') });
    }

    /* the offer in three plain sentences, on the message itself (fix list 1.3): what they want, what 11 people paying means for each side, where you stop losing */
    function offerBlock(s, c, rv) {
      var q = c && c.req, sh = q ? showFor(s, q) : null, ask = rv && rv.ask, name = rv && rv.band ? rv.band.name : '', shape, lines;
      if (!q || !ask || !name || goneQ(q) || truthOut(s, q)) return null;
      shape = ask.shape || 'DOOR';
      if (sh && sh.roomId && SB.UI.offerLines) lines = SB.UI.offerLines(s, sh.id, { band: name, shape: shape, guarantee: ask.guarantee || 0, pct: ask.pct == null ? 1 : ask.pct, says: rv.says });
      if (!lines || !lines.length) lines = [L('askLine', { band: name, deal: dealWords(ask) }) + (shape === 'DOOR' ? ' ' + L('doorAfter') : ''), L('noRoomYet')];
      return h('div', { class: 'ph-offerlines', role: 'note', aria: { label: L('offerNums') } }, lines.map(function (t) { return h('p', { class: 'ph-sys', text: t }); })
        .concat([sh && sh.roomId ? safe(function () { return owedStamp(s, sh.id); }, null) : null]));
    }
    /* what you owe if nobody comes, once there is a show: the same number the notebook prints as "You owe" (Forecast.owe,
     * what is promised and not yet spent), with what it is made of under the stamps. null when nothing is promised. */
    function owedStamp(s, showId) {
      var ow = safe(function () { return SB.Forecast.owe(s, showId); }, null), sh = s.shows && s.shows[showId], slots = (sh && sh.bill && sh.bill.slots) || [], locals, be, lines;
      if (!ow || !(ow.promised > 0)) return null;
      locals = slots.filter(function (x) { return x && x.role === 'LOCAL' && x.fee > 0 && s.bands && s.bands[x.bandId]; });
      lines = (ow.parts || []).filter(function (p) { return p && p.promised && p.amount > 0; }).map(function (p) {
        var tour, lc;
        if (p.cat === 'ROOM') return { label: L('owedRoom'), amount: p.amount };
        if (p.cat === 'TOURING') { tour = slots.filter(function (x) { return x && x.role === 'TOURING' && s.bands && s.bands[x.bandId]; })[0]; if (tour) return { label: s.bands[tour.bandId].name, amount: p.amount }; }
        if (p.cat === 'LOCAL') { lc = locals.filter(function (x) { return x.fee === p.amount; })[0]; if (lc) { locals.splice(locals.indexOf(lc), 1); return { label: s.bands[lc.bandId].name, amount: p.amount }; } }
        return { label: String(p.label || ''), amount: p.amount };
      });
      be = safe(function () { var b = SB.Forecast.breakEven(s, showId); return b && !b.hat && num(b.even) ? b.even : null; }, null);
      return stamps({ total: ow.promised, lines: lines, breakEven: be });
    }
    function theirBubble(s, m, rv, c) {
      var sig = rv && m.kind === 'REQUEST' && rv.signals ? rv.signals : [], hot = c && c.needs ? hotInk() : null;
      return h('div', { class: 'ph-bub ph-bub--them pz-paper' }, [
        m.subject && m.kind === 'REQUEST' ? h('p', { class: 'ph-bub-subj', text: m.subject }) : null,
        bodyText(s, m, c),
        m.kind === 'REQUEST' ? safe(function () { return offerBlock(s, c, rv); }, null) : null,
        num(m.replyBy) ? h('p', { class: 'ph-replyby' + (hot ? ' is-hot' : ''), style: hot ? { '--hot': hot, '--hot-ink': lightInk(hot) ? T : W } : null, text: up(L('replyBy', { day: dayWord(s, m.replyBy) })) }) : null,
        sig.length ? h('ul', { class: 'ph-sigs', aria: { label: L('signals') } }, sig.map(function (g) {
          return h('li', { class: 'ph-sig' }, [h('b', { text: g.good === true ? '+' : (g.good === false ? '−' : '?') }), ' ', g.text || '']);
        })) : null,
        m.kind === 'REQUEST' && c && c.req && truthOut(s, c.req) ? teachNote(s, c.req) : null
      ]);
    }
    function myBubble(text, mark) {
      return h('div', { class: 'ph-bub ph-bub--me' + (mark === 'queued' ? ' is-queued' : '') }, [
        h('p', { class: 'ph-bub-text', text: text }),
        mark ? h('p', { class: 'ph-bub-mark' + (mark === 'queued' ? ' ph-bub-mark--stamp' : '') },
                 mark === 'queued' ? up(word('jobs.send.tonight', L('queued'))) : (mark === 'waiting' ? up(L('sent')) : '✓')) : null
      ]);
    }
    /** Is this outgoing thing (an outbox item or an ask view) part of this conversation: its request, a show made from it, or an ask its messages answer. */
    function ofConv(s, c, o) {
      var q = c.req, ids = {}, sh = o.showId && s.shows ? s.shows[o.showId] : null, room = o.toId && s.rooms ? s.rooms[o.toId] : null;
      c.msgs.forEach(function (m) { if (m.refs && m.refs.askId) ids[m.refs.askId] = 1; });
      if (!q && room && room.ownerId != null && c.key === 'p:' + room.ownerId) return true;
      return !!((q && (o.requestId === q.id || (o.payload && o.payload.requestId === q.id) || (sh && sh.requestId === q.id))) || (o.id && ids[o.id]));
    }
    function queuedFor(s, c) { return safe(function () { return SB.Mail.outbox(s); }, []).filter(function (o) { return ofConv(s, c, o); }); }
    function toWho(s, c, o) {
      var name = nameOf(s, c);
      return o.toName && o.toName !== name ? L('toWho', { name: o.toName }) + ' ' : '';
    }
    function counterAsk(s, c) {
      var i, m, a;
      for (i = c.msgs.length - 1; i >= 0; i--) {
        m = c.msgs[i]; a = m.refs && m.refs.askId && s.asks ? s.asks[m.refs.askId] : null;
        if (a && a.status === 'COUNTER' && !(a.answer && a.answer.followed)) return a;
      }
      return null;
    }
    function offerMsg(c) { return c.msgs.some(function (m) { return m.refs && m.refs.offerId; }); }
    function decisionFor(s, c) {
      var stop = s.clock && s.clock.stop;
      return offerMsg(c) && stop && stop.kind === 'DECISION' && stop.decision && stop.decision.kind === 'OFFER' ? stop.decision : null;
    }
    function decisionCard(d) {
      var hot = hotInk();
      return h('div', { class: 'ph-bub ph-bub--them ph-bub--card pz-paper', role: 'note', style: { '--hot': hot, '--hot-ink': lightInk(hot) ? T : W } }, [
        d.title ? h('p', { class: 'ph-bub-subj ph-bub-subj--hot', text: d.title }) : null,
        d.body ? h('p', { class: 'ph-bub-text', text: d.body }) : null,
        h('ul', { class: 'ph-likely' }, (d.options || []).slice(0, 4).map(function (o, i) {
          return o.likely || (o.enabled === false && o.why) ? h('li', null, [h('b', { text: String(i + 1) + ' ' }), o.label + ': ' + (o.enabled === false ? o.why : o.likely)]) : null;
        }))
      ]);
    }

    /* ---------------- the band's page ---------------- */

    function pageView(s, c) {
      var q = c.req, rv = safe(function () { return SB.Requests.view(s, q.id); }, null), b = rv && rv.band, ask, dates;
      if (!rv) return h('p', { class: 'ph-sys', text: L('lapsed') });
      ask = rv.ask || {};
      /* nights that have gone by, and every night of a show that has been played, are not offered again */
      dates = playedFor(s, q) || goneQ(q) || passQueued(s, q) ? [] : (rv.dates || []).filter(function (d) { return d && num(d.day) && d.day > today(s); });
      var sel = askDays(s, { q: q });
      return h('div', { class: 'ph-page' }, [
        hero(b, ask, q, rv),
        safe(function () { return flowPanel(s, c, rv); }, null),
        crowds(rv, q),
        /* the band's dates: pressing one leaves it out of (or puts it back in) what you ask the rooms about */
        dates.length ? h('section', { class: 'ph-sec', aria: { label: L('dates') }, data: { tut: 'req-dates', 'tut-ref': q.id } }, [kicker(L('dates')), h('p', { class: 'ph-sys ph-dates-line', text: L('datesLine') }), tearOff(dates, sel, function (d) {
          var cur = askDays(st(), { q: q }).slice(), i = cur.indexOf(d);
          if (i >= 0) { if (cur.length > 1) cur.splice(i, 1); } else cur.push(d);
          draft.days = cur.sort(function (x, y) { return x - y; }); draft.pick = {}; render();
        }), ownLine(s, rv, q), nextRoomBtn(s, q)]) : null,
        road(rv.route || {}),
        askNote(ask),
        safe(function () { var sh = goneQ(q) || playedFor(s, q) ? null : showFor(s, q); return sh && sh.roomId ? owedStamp(s, sh.id) : null; }, null),
        marginNotes(s, q, rv)
      ]);
    }

    /* the show made from this request, once it has been played */
    function playedFor(s, q) { var sh = q ? showFor(s, q) : null; return !!(sh && sh.status === 'PLAYED'); }
    function ownLine(s, rv, q) { var d = ownDate(s, rv, q); return d ? h('p', { class: 'fp-line ph-own', text: ownLabel(d) }) : null; }
    /* FIND A ROOM, the plain next step right under the date pages (once the band checks out) */
    function nextRoomBtn(s, q) {
      var f = flowOf(s, q), asked = !!(f.show && safe(function () { return SB.Rooms.askable(s, f.show.id).some(function (r) { return !!r.asked; }); }, false));
      if (passQueued(s, q)) return null;
      if (f.stage === 'VET' && findLeft(f)) return findLocked(findLeft(f), 'ph-nextroom', 'find-room-dates');
      if (f.stage !== 'ROOMS') return null;
      return tab('find-room-dates', L(asked ? 'askAnother' : 'findRoom'), function () { view = 'rooms'; draft.cal = null; render(); }, { cls: 'ph-nextroom', aria: L('findRoomL') });
    }

    /** their mark big on a black bar, where they come from, how many of them */
    function hero(b, ask, q, rv) {
      var k = K(), inner, W2 = 330, H2 = 104;
      if (!b) return null;
      inner = k.paper(4, 4, W2 - 12, H2 - 14, { seed: 'hero' + b.id, stock: T, sx: 4, sy: 6, burn: 0 }) +
              k.sticker({ rect: [64, 14, 196, 66] }, nest(SB.Identity.bandMark({ id: b.id, name: b.name, genre: b.genre }, 60), 72, 17, 180 * 1.0, 180), { seed: 'hm' + b.id, edge: 4 }) ;
      return h('section', { class: 'ph-hero', aria: { label: b.name } }, [
        pic(inner, W2, H2, { label: b.name, cls: 'ph-hero-art' }),
        h('div', { class: 'ph-hero-row' }, [
          SB.UI.Kit && SB.UI.Kit.photo ? SB.UI.Kit.photo({ ids: PLAYERS[hashOf(b.id) % PLAYERS.length], w: 150, h: 92, unit: 'var(--p)', res: copyRes(), paper: STOCK[0], tape: ['top'], rot: -2, seed: 'hero' + b.id, cls: 'ph-hero-photo', alt: b.name }) : null,
          h('p', { class: 'ph-hero-line' }, [
          b.home ? h('span', { class: 'ph-hero-from' }, [gpic('VAN', 26, 'hv'), up(L('from', { home: b.home }))]) : null,
          num(ask.members) ? h('span', { class: 'ph-hero-from' }, [gpic('HEADS', 26, 'hh'), up(L('members', { n: ask.members }))]) : null
        ])
        ]),
        goneQ(q) && !passQueued(st(), q) ? h('p', { class: 'ph-sys', text: L('lapsed') }) : null,
        rv.shortNotice ? hotNote(rv.shortNotice) : null
      ]);
    }

    function hotNote(text) {
      var hot = hotInk();
      return h('p', { class: 'ph-hotnote', role: 'note', style: { '--hot': hot, '--hot-ink': lightInk(hot) ? T : W } }, [h('b', { text: '!! ' }), text]);
    }

    /** a few plain words under a scene word, kept small */
    function gloss(key, slots) { return h('p', { class: 'ph-gloss', text: L(key, slots) }); }

    /** what they say they draw beside your own guess, as two little crowds; a range is a faded crowd */
    function crowds(rv, q) {
      var here = rv.here, says = num(rv.says) ? rv.says : null, top = Math.max(says || 0, here && num(here.hi90) ? here.hi90 : 0),
          unit = Math.max(1, Math.ceil(top / 32)), lbl = here ? (here.text || (here.lo90 + '–' + here.hi90)) : '?', a, b2;
      function n(v) { return Math.round(v / unit); }
      a = says === null ? null : crowd(n(says), 0, 'say' + q.id, 7);
      b2 = here ? crowd(n(here.lo50), Math.max(0, n(here.hi90) - n(here.lo50)), 'gs' + q.id, 7) : null;
      return h('section', { class: 'ph-crowds pz-paper', role: 'group', aria: { label: L('theySay') + ' ' + (says === null ? '?' : says) + '. ' + L('guess') + ' ' + lbl } }, [
        h('div', { class: 'ph-crowd' }, [
          h('div', { class: 'ph-crowd-top' }, [kicker(L('theySay')), mk(says === null ? '?' : String(says), 30, { seed: 'cs' })]),
          gloss('glossSay'),
          a ? pic(a[0], a[1], a[2]) : null
        ]),
        h('div', { class: 'ph-crowd ph-crowd--mine', data: { tut: 'req-guess', 'tut-ref': q.id } }, [
          h('div', { class: 'ph-crowd-top' }, [kicker(L('guess')), mk(lbl, 30, { seed: 'cg', fill: ink('ballpointBlue') })]),
          gloss('glossGuess'),
          b2 ? pic(b2[0], b2[1], b2[2]) : h('p', { class: 'ph-sys', text: L('noGuess') })
        ]),
        unit > 1 ? h('div', { class: 'ph-each-w' }, [h('p', { class: 'ph-each' }, [pic(head(10, 10, 0.8, 'each'), 20, 26), up(L('each', { n: unit }))]), gloss('glossEach', { n: unit })]) : null,
        rv.guessWhy ? h('p', { class: 'ph-sys ph-guess-why', text: rv.guessWhy }) : null
      ]);
    }

    /** "You have a show that night at {room}." for a date the player's own show holds; '' when none */
    function ownLabel(d) {
      var s = st(), sh = d && d.own && s && s.shows ? s.shows[d.own] : null, room = sh && sh.roomId && s.rooms && s.rooms[sh.roomId] ? s.rooms[sh.roomId].name : '';
      if (!sh) return '';
      return room ? L('ownNight', { room: room }) : L('ownNightNo');
    }
    /** the first date (still ahead, among the nights being asked about) where the player's own show is */
    function ownDate(s, rv, q) {
      var days = askDays(s, { q: q }), i, d;
      for (i = 0; i < (rv.dates || []).length; i++) { d = rv.dates[i]; if (d.own && d.day > today(s) && days.indexOf(d.day) >= 0 && s.shows && s.shows[d.own]) return d; }
      return null;
    }

    /** tearOff(dates, onPick): a small tear-off calendar: one page per date they can do; the picked one circled */
    function tearOff(dates, sel, onPick) {
      return h('div', { class: 'ph-tear', role: 'group' }, dates.map(function (d) {
        var k = K(), t = SB.time.date(d.day), on = (sel || []).indexOf(d.day) >= 0, busy = (d.rooms || []).filter(function (x) { return x.state && x.state !== 'OPEN'; }),
            clash = d.clash && d.clash.length, crowd = d.crowd && d.crowd.length ? d.crowd : null, out = '', w = 68, ht = 84, i, names = [], own = ownLabel(d), said;
        /* each room is named once, however many lists it turns up in */
        (d.clash || []).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
        busy.forEach(function (x) { if (names.indexOf(x.name) < 0) names.push(x.name); });
        said = names.length ? (clash ? L('clash') + ': ' : L('calTaken') + ': ') + names.join(', ') : '';
        out += k.paper(3, 3, w - 10, ht - 10, { seed: 'tp' + d.day, stock: on ? 'white' : 'bone', sx: 3, sy: 4, burn: 0.35, cut: 1.4,
                                               inner: '<path d="M0 0H' + w + 'V20H0Z" fill="' + T + '"/>' + k.type(up(SB.time.fmt(d.day, 'dow3')), w / 2 - 2, 16, 11, { anchor: 'middle', fill: W, bold: true }) +
                                                      '<path d="M5 24H' + (w - 12) + '" stroke="' + T + '" stroke-width="1.4" stroke-dasharray="3 3"/>' });
        out += k.marker(String(t.d), w / 2 - 2, 58, 26, { anchor: 'middle', seed: 'dn' + d.day });
        out += k.type(up(SB.time.fmt(d.day, 'month').slice(0, 3)), w / 2 - 2, 72, 10, { anchor: 'middle', bold: true });
        if (on) out += k.circle3(w / 2 - 2, 50, 27, 22, { seed: 'cir' + d.day, stroke: ink('ballpointBlue'), sw: 2 });
        if (clash) out += k.xout(10, 28, w - 24, ht - 40, { seed: 'cx' + d.day, sw: 3.4 });
        if (crowd) out += '<g transform="translate(' + (w - 24) + ' 26)">' + glyph('HEADS', 14, 'cw' + d.day) + '</g>';
        for (i = 0; i < Math.min(3, busy.length); i++) out += '<g transform="translate(' + (6 + i * 14) + ' ' + (ht - 22) + ')">' + glyph('KEY', 14, 'bk' + i) + '</g>';
        /* a night inside the minimum lead cannot be asked about any more: it stays on the page, faded, and does not press */
        return h('button', { type: 'button', class: 'ph-tear-pg pz-hl' + (on ? ' is-on' : '') + (d.soon ? ' is-soon' : ''), data: { fk: 'day-' + d.day }, aria: { pressed: on ? 'true' : 'false', disabled: d.soon ? 'true' : null,
                 label: SB.time.fmt(d.day, 'long') + (d.soon ? ', ' + L('soonDate') : '') + (own ? ', ' + own : '') + (said ? ', ' + said : '') + (crowd ? ', ' + crowd.join(' ') : '') },
                 title: [d.soon ? L('soonDate') : '', own, said].concat(crowd || []).filter(Boolean).join('\n') || null,
                 on: { click: function () { if (!d.soon) onPick(d.day); } } }, pic(out, w, ht));
      }));
    }

    /** road(route): the run drawn as a road through the real towns, here starred, drive times taped on the legs */
    function road(r) {
      var nodes = [], k = K(), Wd = 380, H = 150, out = '', pts, i, n, x, y, lab = [];
      (r.stops || []).forEach(function (st0) {
        var last = nodes[nodes.length - 1];
        if (st0.here && last && last.here) { last.days.push(st0.day); return; }
        nodes.push({ name: st0.name || '', state: st0.state || '', here: !!st0.here, days: num(st0.day) ? [st0.day] : [] });
      });
      if (!nodes.length && ((r.prev && r.prev.name) || (r.next && r.next.name))) {
        if (r.prev && r.prev.name) nodes.push({ name: r.prev.name, state: r.prev.state, days: [] });
        nodes.push({ name: L('here'), here: true, days: [] });
        if (r.next && r.next.name) nodes.push({ name: r.next.name, state: r.next.state, days: [] });
      }
      if (nodes.length < 2) return null;
      n = nodes.length;
      pts = nodes.map(function (nd, j) { return [36 + j * (Wd - 72) / (n - 1), 72 + (j % 2 ? -18 : 18)]; });
      out += k.path(pts, { seed: 'rd', sw: 15, wob: 1, cap: 'square' });
      out += '<path d="' + k.smooth(pts, false) + '" fill="none" stroke="' + W + '" stroke-width="2" stroke-dasharray="7 6"/>';
      for (i = 0; i < n; i++) {
        x = pts[i][0]; y = pts[i][1];
        if (nodes[i].here) out += k.sticker({ circle: [x, y, 15] }, k.star(x, y, 26, { seed: 'hr' }), { seed: 'hst', edge: 3 });
        else out += '<path d="M' + (x - 6) + ' ' + (y - 6) + 'h12v12h-12Z" fill="' + W + '" stroke="' + T + '" stroke-width="2.4"/>';
      }
      for (i = 0; i < n; i++) {
        if (!nodes[i].here) continue;
        if (i > 0 && r.prev && r.prev.minutes) out += legTime(pts[i - 1], pts[i], r.prev.minutes, 'p');
        if (i < n - 1 && r.next && r.next.minutes) out += legTime(pts[i], pts[i + 1], r.next.minutes, 'n');
        break;
      }
      for (i = 0; i < n; i++) {
        x = pts[i][0]; y = i % 2 ? pts[i][1] - 24 : pts[i][1] + 34;
        out += k.type(up(nodes[i].here ? L('here') : nodes[i].name), x, y, 11, { anchor: 'middle', bold: true, maxWidth: (Wd - 20) / Math.max(2, n - 1) + 4 });
        if (nodes[i].days.length) out += k.type(up(nodes[i].days.map(function (d) { return SB.time.fmt(d, 'md'); }).join('/')), x, i % 2 ? y - 13 : y + 13, 9, { anchor: 'middle' });
        lab.push((nodes[i].here ? L('here') : nodes[i].name + (nodes[i].state ? ', ' + nodes[i].state : '')) + (nodes[i].days.length ? ' ' + nodes[i].days.map(function (d) { return SB.time.fmt(d, 'md'); }).join(', ') : ''));
      }
      return h('section', { class: 'ph-sec ph-road' }, [
        kicker(L('route')),
        pic(out, Wd, H, { cls: 'ph-road-art', label: L('route') + ': ' + lab.join(', ') +
                 (r.prev && r.prev.minutes ? '. ' + drive(r.prev.minutes) + ' from ' + r.prev.name : '') + (r.next && r.next.minutes ? '. ' + drive(r.next.minutes) + ' to ' + r.next.name : '') })
      ]);
    }
    function drive(min) { return L('drive', { h: Math.floor(min / 60), m: (min % 60 < 10 ? '0' : '') + (min % 60) }); }
    function legTime(a, b, min, sd) {
      var k = K(), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 22, t = drive(min), w = k.typeWidth(t, 12) + 18;
      return k.tape(x, y, w, 20, { seed: 'lg' + sd, rot: sd === 'p' ? -4 : 3, op: 0.95 }) + k.type(t, x, y + 4, 12, { anchor: 'middle', bold: true });
    }

    function askNote(ask) {
      return h('section', { class: 'ph-ask pz-paper', aria: { label: L('theAsk') } }, [
        pic(K().tape(40, 12, 76, 20, { seed: 'askt', rot: -4 }), 80, 24, { cls: 'ph-ask-tape' }),
        kicker(L('theAsk')),
        h('p', { class: 'ph-ask-deal', text: dealWords(ask) }),
        (ask.shape || 'DOOR') === 'DOOR' ? gloss('glossCut') : null,
        h('div', { class: 'ph-ask-things' }, [
          ask.meal ? h('span', { class: 'ph-thing' }, [gpic('MEAL', 30, 'am'), up(L('meal'))]) : null,
          ask.lodging ? h('span', { class: 'ph-thing' }, [gpic('FLOOR', 30, 'af'), up(L('lodging'))]) : null
        ])
      ]);
    }

    /* ================================================================== */
    /* spec 15: a band's request, one clear next step at a time            */
    /*   VET (look into them) -> FLAG (what was found) | ROOMS (find a room, the rooms' answers) -> BOOKED (tell them   */
    /*   it's on) -> TOLD (the notebook is next). Reads SB.Vet, SB.Rooms, SB.Mail; changes state only through act.     */
    /* ================================================================== */

    function vetHours() { var v = SB.Config.VETTING; return v && num(v.hours) ? v.hours : 0.5; }
    function warnHours() { var v = SB.Config.VETTING, w = v && v.warn; return w && num(w.hours) ? w.hours : vetHours(); }
    function clockWhy(r) { return r ? ((SB.Clock && SB.Clock.why ? SB.Clock.why(r) : r.why) || '') : ''; }
    function bandOfQ(s, q) { return q && q.bandId && s.bands ? s.bands[q.bandId] || null : null; }
    function vstat(s, bid) { return bid && SB.Vet && SB.Vet.status ? safe(function () { return SB.Vet.status(s, bid); }, null) : null; }
    function today(s) { return s.clock && num(s.clock.day) ? s.clock.day : 0; }
    function the(d) { return SB.time.fmt(d, 'the'); }
    /* "the 14th", "the 14th–16th", "the 14th, 16th and 18th" */
    function nightsShort(days) {
      var d = (days || []).slice().sort(function (a, b) { return a - b; }), run = true, i, o = function (x) { return SB.text.ordinal(SB.time.date(x).d); };
      if (!d.length) return '';
      if (d.length === 1) return the(d[0]);
      for (i = 1; i < d.length; i++) if (d[i] !== d[i - 1] + 1) run = false;
      if (run) return 'the ' + o(d[0]) + '–' + o(d[d.length - 1]);
      return 'the ' + d.slice(0, -1).map(o).join(', ') + ' and ' + o(d[d.length - 1]);
    }
    function nightsLong(days) { return safe(function () { return SB.Rooms.nights(days, 'or'); }, '') || days.map(function (d) { return SB.time.fmt(d, 'short'); }).join(', '); }
    function link(key, text, onClick, o) {
      o = o || {};
      return h('button', { type: 'button', class: 'fp-link pz-hl', data: { fk: key, tut: o.tut || null }, aria: { label: o.aria || text }, on: { click: onClick } }, text);
    }

    /* the band told the date and the room: a TERMS ask on this request that is out, answered yes or countered */
    function told(s, q) {
      var k, a;
      for (k in (s.asks || {})) { a = s.asks[k]; if (a && a.kind === 'TERMS' && a.requestId === q.id && a.status !== 'WITHDRAWN' && a.status !== 'NO') return true; }
      return false;
    }
    function flowOf(s, q) {
      var b = bandOfQ(s, q), show = showFor(s, q), st = b ? vstat(s, b.id) : null, f = { q: q, b: b, show: show, vet: st, stage: 'ROOMS' };
      if (goneQ(q)) f.stage = 'GONE';
      else if (q.status === 'ACCEPTED' || (show && show.status === 'PLAYED')) f.stage = 'TOLD';
      else if (show && show.roomId && (show.status === 'CONFIRMED' || show.status === 'DRAFT')) f.stage = told(s, q) ? 'TOLD' : 'BOOKED';
      else if (st && !st.vetted) f.stage = 'VET';
      else if (st && st.flag && st.anyway == null) f.stage = 'FLAG';
      f.anyway = !!(st && st.flag && st.anyway != null);
      return f;
    }

    /* the nights asked about: what the player left ticked of the band's dates (or a local show's own nights) */
    function rawDays(s, ctx) {
      var t = today(s), d = ctx.q ? (ctx.q.dates || []) : (ctx.show ? (ctx.show.askDays || [ctx.show.day]) : []);
      return d.filter(function (x) { return num(x) && x > t; }).sort(function (a, b) { return a - b; });
    }
    /* the nights that can still be asked about: not one of them inside the minimum lead (the engine would refuse it) */
    function baseDays(s, ctx) { var e = earliestNight(s, ctx); return rawDays(s, ctx).filter(function (x) { return x >= e; }); }
    /* the first night a room can be asked about: a show needs C.VENUE.minLead days to come together (Rooms.askDates refuses
     * anything sooner), a band's own dates counting from the day they wrote */
    function earliestNight(s, ctx) {
      var q = ctx && ctx.q ? ctx.q : null, lead = (SB.Config.VENUE && SB.Config.VENUE.minLead) || 6;
      if (SB.Requests && SB.Requests.earliest) { var e = safe(function () { return SB.Requests.earliest(s, q); }, null); if (num(e)) return e; }
      return q ? Math.max(today(s) + 2, (num(q.day) ? q.day : today(s)) + lead) : today(s) + lead;
    }
    function soonDays(s, ctx) { var e = earliestNight(s, ctx); return rawDays(s, ctx).filter(function (d) { return d < e; }); }
    function minLeadDays() { return (SB.Config.VENUE && SB.Config.VENUE.minLead) || 6; }
    function askDays(s, ctx) {
      var base = baseDays(s, ctx), cur = (draft.days || []).filter(function (d) { return base.indexOf(d) >= 0; });
      return cur.length ? cur : base;
    }

    /* what is left before FIND A ROOM opens: the checks not done yet, in order, or the morning's answer; '' once there is nothing left */
    function findLeft(f) {
      var st = f && f.vet, left;
      if (!st || st.vetted || st.known) return '';
      left = CHECKS.filter(function (ck) { return !st.done || st.done[ck] == null; });
      if (left.length) return L('vetLeft', { n: left.length, list: left.map(function (ck) { return L('vetRow.' + ck); }).join(', ') });
      return st.waiting ? L('vetLeftWait') : '';
    }
    /* FIND A ROOM, greyed, with the line that says what to do first (no tape points at it: it cannot be pressed) */
    function findLocked(line, cls, key) {
      return tab(key || 'find-room', L('findRoom'), function () { /* not yet */ }, { disabled: true, cls: cls || null, sub: line, aria: L('findRoomL') + '. ' + line });
    }

    function flowPanel(s, c, rv) {
      var f = flowOf(s, c.req);
      f.rv = rv;
      if (f.stage === 'GONE') return null;
      return h('div', { class: 'fp-flow' }, [
        f.stage === 'VET' || f.stage === 'FLAG' || f.stage === 'ROOMS' ? vetSection(s, f) : null,
        f.stage === 'FLAG' || f.stage === 'ROOMS' ? verdict(s, f) : null,
        f.stage === 'ROOMS' ? roomsSoFar(s, f) : null,
        f.stage === 'BOOKED' || f.stage === 'TOLD' ? bookedCard(s, f) : null
      ]);
    }

    /* ---------------- LOOK INTO THEM: three checks, three rows ---------------- */

    function vetSection(s, f) {
      var st = f.vet, b = f.b, said = (b && b.vet && b.vet.said) || {}, firstOpen = null;
      if (!b || !st) return null;
      if (st.known && !st.flag) return h('section', { class: 'ph-sec fp-vet is-known', aria: { label: L('vetHead') } }, [kicker(L('vetHead')), h('p', { class: 'fp-line', text: L('vetKnown', { band: b.name }) })]);
      CHECKS.forEach(function (ck) { if (!firstOpen && st.done && st.done[ck] == null) firstOpen = ck; });
      return h('section', { class: 'ph-sec fp-vet' + (st.vetted ? ' is-vetted' : ''), aria: { label: L('vetHead') }, data: { tut: 'vet', 'tut-ref': f.q.id } }, [
        kicker(L('vetHead')),
        st.vetted ? null : h('p', { class: 'fp-line', text: L('vetWhy') }),
        h('ol', { class: 'fp-checks' }, CHECKS.map(function (ck) { return checkRow(s, f, ck, said, ck === firstOpen); })),
        st.vetted ? null : bookerCoupon(s, f)
      ]);
    }
    /* what the ask-around turned up: the morning's message about the band */
    function aroundAnswer(s, bid) {
      var ms = (s.mail && s.mail.messages) || [], i, m;
      for (i = ms.length - 1; i >= 0; i--) { m = ms[i]; if (m && m.kind === 'SCENE' && m.refs && m.refs.bandId === bid && !m.refs.askId && !m.refs.showId && m.body) return m.body; }
      return '';
    }
    function checkRow(s, f, ck, said, first) {
      var st = f.vet, done = !!(st.done && st.done[ck] != null), waiting = ck === 'AROUND' && done && st.waiting, text = '', can, why = '', hrs = vetHours(), name = L('vetRow.' + ck);
      if (done && !waiting) text = (ck === 'AROUND' ? aroundAnswer(s, f.b.id) : '') || said[ck] || '';
      if (!done) { can = safe(function () { return SB.Vet.can(s, f.b.id, ck); }, null); if (can && can.ok === false) why = clockWhy(can); }
      return h('li', { class: ['fp-check', done ? 'is-done' : '', waiting ? 'is-waiting' : ''] }, [
        h('div', { class: 'fp-check-top' }, done ? [
          gpic('TICK', 22, 'vk' + ck, 'fp-tick'),
          h('span', { class: 'fp-check-name', text: up(name) }),
          h('span', { class: 'fp-check-when', text: up(waiting ? L('vetWaitShort') : L('vetDone')) })
        ] : [
          tab('vet-' + ck, costTag(name, hrs), function () { runCheck(f, ck); },
              { tut: 'vet-' + ck, ref: f.q.id, disabled: !!why, sub: why || null, hot: first && !why, cls: 'fp-check-go', aria: L('vetWhat.' + ck) + ' ' + costTag(name, hrs) + (why ? '. ' + why : '') })
        ]),
        h('p', { class: 'fp-check-said' + (done ? ' is-said' : ''), text: done ? (waiting ? L('vetWait') : text) : L('vetWhat.' + ck) })
      ]);
    }
    function runCheck(f, ck) {
      var bid = f.b.id, qid = f.q.id;
      act(function (x) {
        var r = SB.Vet.run(x, bid, ck, { requestId: qid }), v;
        /* what the check turned up stays on the band, so the row can say it again tomorrow */
        if (r && r.ok !== false) { v = x.bands[bid] && x.bands[bid].vet; if (v) { if (!v.said) v.said = {}; v.said[ck] = r.text || ''; } }
        return r;
      });
    }
    /* ASK A BOOKER stays as an optional extra when you have a contact on their route. A booker in another town answers in
     * a day or up to C.WAIT.CONTACT days, or never: the row says the real window, and a silence that runs out says NO
     * ANSWER and offers somebody else (Requests.view hands over a contact who has not been asked yet). */
    function bookerAsks(s, q) {
      return Object.keys(s.asks || {}).map(function (k) { return s.asks[k]; }).filter(function (a) {
        return a && a.kind === 'CONTACT_VET' && a.status !== 'WITHDRAWN' && (a.requestId === q.id || (a.payload && a.payload.requestId) === q.id);
      }).sort(function (x, y) { return (x.queuedDay || 0) - (y.queuedDay || 0); });
    }
    /* the name on the message a silent ask left behind (Mail.closeSilent writes it from whoever was asked) */
    function askWho(s, a) {
      var ms = (s.mail && s.mail.messages) || [], i, m;
      for (i = ms.length - 1; i >= 0; i--) { m = ms[i]; if (m && m.refs && m.refs.askId === a.id && m.fromName) return m.fromName; }
      return '';
    }
    function bookerWindow(a) {
      var w = a && a.window, hi = w && num(w.hi) ? w.hi : ((SB.Config.WAIT && SB.Config.WAIT.CONTACT && SB.Config.WAIT.CONTACT.days) || [1, 6])[1];
      return Math.max(1, Math.ceil(hi));
    }
    function bookerGo(f, v, key, label, aria) {
      return tab(key, costTag(label, mailHours()), function () {
        act(function (x) { return SB.Mail.ask(x, 'CONTACT_VET', v.available.contactId, { requestId: f.q.id }); });
      }, { cls: 'fp-extra', aria: aria });
    }
    function bookerCoupon(s, f) {
      var v = ((f.rv && f.rv.vet) || []).filter(function (x) { return x.action === 'ASK_BOOKER'; })[0], mine, last, open, silent, who;
      if (!v) return null;
      mine = bookerAsks(s, f.q); last = mine[mine.length - 1] || null;
      open = mine.filter(function (a) { return a.status === 'QUEUED' || a.status === 'SENT'; })[0] || null;
      silent = last && last.status === 'NO' && last.answer && last.answer.why === 'NO_ANSWER';
      if (v.done != null) return h('p', { class: 'fp-line fp-extra', text: up(L('vetBooker')) + ': ' + L('vetDone') });
      if (open) {
        return h('div', { class: 'fp-extra' }, [
          h('p', { class: 'fp-line', text: up(L('vetBooker')) + ': ' + L(open.status === 'QUEUED' ? 'queued' : 'sent') }),
          h('p', { class: 'fp-line fp-booker-wait', text: L('vetBookerWait', { n: bookerWindow(open) }) })
        ]);
      }
      if (silent) {
        who = askWho(s, last) || L('vetBookerWho');
        return h('div', { class: 'fp-extra fp-booker-no' }, [
          h('p', { class: 'fp-line' }, [h('b', { class: 'fp-noanswer', text: up(L('vetBooker')) + ': ' + up(L('vetBookerNo')) }), ' ', L('vetBookerNever', { who: who })]),
          v.available && v.available.ok ? bookerGo(f, v, 'vet-ASK_BOOKER-else', up(L('vetBookerElse')), L('vetBookerElseL', { band: f.b ? f.b.name : '' }))
                                        : h('p', { class: 'fp-line', text: L('vetBookerNobody') })
        ]);
      }
      if (!(v.available && v.available.ok)) return null;
      return bookerGo(f, v, 'vet-ASK_BOOKER', L('vetBooker'), L('vetLong.ASK_BOOKER'));
    }

    /* ---------------- CHECKS OUT, or what was found ---------------- */

    function verdict(s, f) {
      var st = f.vet, b = f.b, hot;
      if (!st || !b || !st.vetted || (st.known && !st.flag)) return null;
      if (!st.flag) {
        return h('section', { class: 'fp-clear', aria: { label: L('checksOut') } }, [
          pic(stampMark(up(L('checksOut')), ink('ballpointBlue'), -5, 'co'), stampW(up(L('checksOut'))), 40, { cls: 'fp-stamp', label: L('checksOut') }),
          h('p', { class: 'fp-line', text: L('checksOutLine', { band: b.name }) })
        ]);
      }
      hot = hotInk();
      return h('section', { class: 'fp-found pz-paper', role: 'note', aria: { label: L('foundHead') }, style: { '--hot': hot, '--hot-ink': lightInk(hot) ? T : W } }, [
        kicker(L('foundHead')),
        h('p', { class: 'fp-found-t', text: st.flag.text || '' }),
        f.anyway ? h('p', { class: 'fp-line', text: L('anywayLine') }) : h('p', { class: 'fp-line', text: L('foundLine') }),
        st.warned != null ? h('p', { class: 'fp-line', text: L('warnedLine') }) : null
      ]);
    }

    /* ---------------- the rooms asked so far, and their answers ---------------- */

    function roomsSoFar(s, f) {
      var show = f.show, kids = [], list, offs, k, a;
      if (!show) return null;
      list = safe(function () { return SB.Rooms.askable(s, show.id); }, []) || [];
      offs = safe(function () { return SB.Rooms.offers(s, show.id); }, []) || [];
      list.filter(function (r) { return r.asked === 'WAITING'; }).forEach(function (r) {
        kids.push(h('p', { class: 'fp-waiting', text: up(L('waitingOn', { name: r.contactName || r.name })) + ' · ' + r.name }));
      });
      offs.filter(function (o) { return o.status === 'OPEN'; }).forEach(function (o) { kids.push(offerCard(s, o, show.id)); });
      for (k in (s.asks || {})) {
        a = s.asks[k];
        if (a && a.kind === 'ROOM_DATES' && a.showId === show.id && a.status === 'NO' && s.rooms && s.rooms[a.toId]) kids.push(h('p', { class: 'fp-line', text: L('roomNo', { room: s.rooms[a.toId].name }) }));
      }
      return kids.length ? h('section', { class: 'ph-sec fp-asked' }, kids) : null;
    }

    /* a room's answer: the open nights, what it costs, what it wants first; TAKE THE 14TH per night, and NO THANKS */
    function offerCard(s, o, showId) {
      var open = o.status === 'OPEN' && o.until >= today(s), needs = (o.needs || []).map(function (n) { return n.text; }).filter(Boolean), who = contactOf(s, o.roomId) || o.room;
      return h('div', { class: 'fp-offer pz-paper' + (open ? '' : ' is-closed'), role: 'group', aria: { label: o.room }, data: { tut: 'offer', 'tut-ref': o.roomId } }, [
        h('p', { class: 'fp-offer-room', text: up(o.room) }),
        open ? h('p', { class: 'fp-line', text: o.nights ? o.nights + '.' : '' }) : null,
        h('p', { class: 'fp-line', text: o.terms && o.terms.words ? L('offerTerms', { terms: o.terms.words }) : L('offerFree') }),
        needs.length ? h('p', { class: 'fp-line', text: L('offerNeeds', { needs: needs.join(' and ') }) }) : null,
        h('p', { class: 'fp-line fp-offer-until', text: open ? L('offerUntil', { name: who, day: SB.time.fmt(o.until, 'dow') }) : L('offerSt.' + (o.status === 'OPEN' ? 'LAPSED' : o.status)) }),
        open ? h('div', { class: 'fp-offer-go' }, (o.open || []).map(function (d, i) {
          return tab('take-' + o.askId + '-' + d, costTag(L('take', { night: the(d) }), mailHours()), function () { takeNight(o.roomId, showId, d); },
                     { hot: i === 0, tut: 'offer-take', ref: o.roomId, sub: SB.time.fmt(d, 'short'), aria: L('take', { night: SB.time.fmt(d, 'long') }) + ', ' + o.room });
        }).concat([tab('nothanks-' + o.askId, L('noThanks'), function () {
          var r = act(function (x) { return SB.Rooms.passOffer(x, o.roomId, showId); });
          if (r && r.ok !== false && r.text) SB.UI.toast(r.text, 'info');
        }, { aria: L('noThanks') + ', ' + o.room })])) : null
      ]);
    }
    /* who the room's answer comes from: the contact's name (the room's own name when it has none) */
    function contactOf(s, roomId) {
      var room = s.rooms && s.rooms[roomId], p = room && room.ownerId && s.people ? s.people[room.ownerId] : null;
      return p ? (p.nick || [p.first, p.last].filter(Boolean).join(' ')) : '';
    }
    function takeNight(roomId, showId, d) {
      var r = act(function (x) { return SB.Rooms.take(x, roomId, showId, d); }), s, sh;
      if (!r || r.ok === false) return;
      stamped = showId;
      if (r.text) SB.UI.toast(r.text, 'info');
      /* the band's thread is where the next step is: tell them it's on */
      s = st(); sh = s && s.shows ? s.shows[showId] : null;
      if (sh && sh.requestId && convKey !== 'q:' + sh.requestId && convOf(s, 'q:' + sh.requestId)) { openConv('q:' + sh.requestId, 'page'); return; }
      if (view === 'rooms') view = convKey ? 'page' : 'list';
      render();
    }

    /* ---------------- booked: tell them it's on; then the notebook ---------------- */

    function bookedCard(s, f) {
      var show = f.show, room = show && show.roomId && s.rooms ? s.rooms[show.roomId] : null, sl, card;
      if (!show) return null;
      sl = { night: SB.time.fmt(show.day, 'long'), room: room ? room.name : '' };
      /* a show that has been played reads as played: no "build the rest of the bill" on a night that is over */
      if (show.status === 'PLAYED') {
        sl.band = f.b ? f.b.name : '';
        card = h('section', { class: 'fp-booked fp-played pz-paper', aria: { label: L('playedHead') } }, [
          pic(stampMark(up(L('playedHead')), ink('brick'), -4, 'pl'), stampW(up(L('playedHead'))), 40, { cls: 'fp-stamp', label: L('playedHead') }),
          h('p', { class: 'fp-line fp-booked-t', text: L(room ? 'playedLine' : 'playedLineNoRoom', sl) })
        ]);
        return card;
      }
      card = h('section', { class: 'fp-booked pz-paper', aria: { label: L('bookedHead') } }, [
        pic(stampMark(up(L('bookedHead')), ink('brick'), -4, 'bk'), stampW(up(L('bookedHead'))), 40, { cls: 'fp-stamp', label: L('bookedHead') }),
        h('p', { class: 'fp-line fp-booked-t', text: L(show.status === 'CONFIRMED' ? 'bookedLine' : 'heldLine', sl) }),
        f.stage === 'TOLD' ? h('p', { class: 'fp-line fp-next', text: f.q.status === 'ACCEPTED' ? L('doneLine', { band: f.b ? f.b.name : '' }) : L('toldLine') }) : null
      ]);
      /* a night just taken lands with the stamp and its sound, like the morning's answers (js/ui/finish.js); once per show */
      if (SB.Finish && SB.Finish.move && stamped === show.id) {
        stamped = null;
        safe(function () { SB.Finish.move(card.querySelector('.fp-stamp') || card, 'stamp', { delay: 120, cue: 'stamp', cueAt: 83, cueOpts: { gain: -6 } }); });
      }
      return card;
    }

    /* ---------------- the room list inside the phone ---------------- */

    function roomCtx(s, c) {
      var q = c && c.req ? c.req : null, show = q ? showFor(s, q) : (roomShow && s.shows ? s.shows[roomShow] || null : null), b = q ? bandOfQ(s, q) : null, vs = b ? vstat(s, b.id) : null;
      return { q: q, show: show, name: b ? b.name : '', anyway: !!(vs && vs.flag && vs.anyway != null) };
    }
    function roomsView(s, ctx) {
      var showId = ctx.show ? ctx.show.id : null, list = safe(function () { return SB.Rooms.askable(s, showId); }, []) || [], days = askDays(s, ctx), soon = soonDays(s, ctx);
      /* every night is inside the lead: no room could be asked, so the list gives way to one true line and one press */
      if (!days.length && soon.length) return h('div', { class: 'fp-rooms fp-dead' }, [
        h('h3', { class: 'fp-h', text: up(L('roomsHead')) }),
        hotNote(L('soonAll', { days: minLeadDays() })),
        deadEndGo(s, ctx)
      ]);
      return h('div', { class: 'fp-rooms' }, [
        h('h3', { class: 'fp-h', text: up(L('roomsHead')) }),
        days.length ? h('p', { class: 'fp-line', text: ctx.name ? L('roomsFor', { band: ctx.name, nights: nightsLong(days) }) : L('roomsOwn', { nights: nightsLong(days) }) }) : null,
        /* a night inside the minimum lead is not offered: say so here, before a press that would be refused */
        soon.length ? hotNote(L('soonLine', { nights: nightsLong(soon), days: minLeadDays() })) : null,
        list.length ? h('ul', { class: 'fp-roomlist' }, list.map(function (r, i) { return roomRow(s, ctx, r, days, i); })) : h('p', { class: 'ph-sys', text: L('roomsNone') })
      ]);
    }
    /* the way out of a room list with nothing to ask: a band's request gets the short no (the same one PASS sends), a show of
     * your own goes back to the notebook's shows to pick another night */
    function deadEndGo(s, ctx) {
      var q = ctx.q;
      if (q) {
        if (passQueued(s, q)) return h('p', { class: 'ph-sys ph-passed', text: L('passedLine') });
        if (goneQ(q)) return null;
        return tab('tell-no', L('tellNo'), function () {
          var r = act(function (x) { return SB.Mail.reply(x, q.id, 'PASS', { tone: 'SHORT' }); });
          if (r && r.ok !== false) { view = 'page'; draft = {}; render(); }
        }, { big: true, hot: true, aria: L('tellNoL', { band: ctx.name }) });
      }
      return tab('pick-night', L('pickNight'), function () { SB.UI.go('shows'); }, { big: true, hot: true, aria: L('pickNightL') });
    }
    function roomRow(s, ctx, r, days, i) {
      var calOpen = draft.cal === r.roomId, pick = draft.pick && draft.pick[r.roomId] ? draft.pick[r.roomId] : days, offer = null, end, tick;
      if (r.asked === 'OFFER' && ctx.show) offer = (safe(function () { return SB.Rooms.offers(s, ctx.show.id); }, []) || []).filter(function (o) { return o.roomId === r.roomId && o.status === 'OPEN'; })[0] || null;
      if (offer) end = offerCard(s, offer, ctx.show.id);
      else if (r.asked === 'WAITING') end = h('p', { class: 'fp-waiting', text: up(L('waitingOn', { name: r.contactName || r.name })) });
      else if (r.holding) end = h('p', { class: 'fp-line', text: L('roomHere') });
      else if (!r.canAsk) end = r.why ? h('p', { class: 'fp-why', text: r.why }) : null;
      else if (!days.length) end = null;
      else {
        end = tab('ask-' + r.roomId, costTag(L('askAbout', { nights: nightsShort(pick) }), mailHours()), function () { askRoom(ctx, r.roomId, pick); },
                  { tut: 'room-ask', ref: r.roomId, hot: i === 0, disabled: !pick.length, cls: 'fp-ask', aria: L('askAbout', { nights: nightsLong(pick) }) + ', ' + r.name });
        /* a greyed ask says why: no night ticked, or no night of theirs open at this room */
        if (!pick.length) end = [end, h('p', { class: 'fp-line fp-ask-why', text: L(roomOpenNights(s, r, days).length ? 'tickFirst' : 'roomNoNight') })];
      }
      /* nights are only ticked where the ask button is right under them; a room you cannot ask just shows its open nights */
      tick = !offer && r.canAsk && r.asked !== 'WAITING' && !r.holding && days.length > 0;
      return h('li', { class: ['fp-room', 'pz-paper', 'ph-cut' + (i % 3), r.canAsk ? '' : 'is-off'], data: { tut: 'room-row', 'tut-ref': r.roomId } }, [
        h('div', { class: 'fp-room-top' }, [
          h('span', { class: 'ph-strip fp-room-name', text: up(r.name) }),
          r.hasCalendar ? tab('cal-' + r.roomId, L('calChip'), function () { toggleCal(ctx, r.roomId); }, { on: calOpen, pressed: calOpen ? 'true' : 'false', cls: 'fp-chip', aria: L(calOpen ? 'hideCal' : 'seeCal') + ', ' + r.name }) : null
        ]),
        h('p', { class: 'fp-room-meta', text: [num(r.cap) ? L('capN', { n: r.cap }) : '', r.costLine || ''].filter(Boolean).join(' · ') }),
        r.contactName ? h('p', { class: 'fp-room-who', text: L('textWho', { name: r.contactName }) }) : null,
        r.warning ? hotNote(r.warning) : null,
        calOpen ? safe(function () { return calendar(s, ctx, r, days, pick, tick); }, null) : null
      ].concat(end));
    }
    /* the nights of the band's that this room has open (a room with no public calendar says yes to any of them) */
    function roomOpenNights(s, r, days) {
      var cal;
      if (!r.hasCalendar || !days.length) return days.slice();
      cal = safe(function () { return SB.Rooms.publicCalendar(s, r.roomId, days[0], days[days.length - 1]); }, []) || [];
      return cal.filter(function (x) { return x.open && days.indexOf(x.day) >= 0; }).map(function (x) { return x.day; });
    }
    function askRoom(ctx, roomId, days) {
      var o = { days: days.slice(), anyway: !!ctx.anyway };
      if (ctx.show) o.showId = ctx.show.id; else if (ctx.q) o.requestId = ctx.q.id;
      var r = act(function (x) { return SB.Rooms.askDates(x, roomId, o); });
      if (r && r.ok !== false && r.showId && !ctx.q) roomShow = r.showId;
      if (r && r.ok !== false) { draft.cal = null; render(); }
    }
    /* a calendar room: open its month and start from the band's nights that are open on it */
    function toggleCal(ctx, roomId) {
      var s = st(), days, cal, open;
      if (draft.cal === roomId) { draft.cal = null; render(); return; }
      draft.cal = roomId;
      days = askDays(s, ctx);
      cal = days.length ? safe(function () { return SB.Rooms.publicCalendar(s, roomId, days[0], days[days.length - 1]); }, []) || [] : [];
      open = cal.filter(function (x) { return x.open && days.indexOf(x.day) >= 0; }).map(function (x) { return x.day; });
      if (!draft.pick) draft.pick = {};
      draft.pick[roomId] = open;
      render();
    }
    function calendar(s, ctx, r, days, pick, tick) {
      var t = today(s), lo, hi, from, to, cal, by = {}, cells = [], d, e, mine, i;
      if (!days.length) return null;
      lo = days[0]; hi = days[days.length - 1];
      from = lo - SB.time.dow(lo); to = hi + 6 - SB.time.dow(hi);
      cal = safe(function () { return SB.Rooms.publicCalendar(s, r.roomId, Math.max(from, t + 1), to); }, []) || [];
      cal.forEach(function (x) { by[x.day] = x; });
      for (i = 0; i < 7; i++) cells.push(h('span', { class: 'fp-cal-dow', aria: { hidden: 'true' }, text: up(SB.time.fmt(from + i, 'dow3')).slice(0, 2) }));
      for (d = from; d <= to; d++) {
        e = by[d]; mine = days.indexOf(d) >= 0;
        if (mine && e && e.open && tick) cells.push(calTick(r.roomId, d, pick.indexOf(d) >= 0));
        else cells.push(h('span', { class: ['fp-cal-d', !e ? 'is-past' : (e.open ? 'is-open' : 'is-taken'), mine ? 'is-theirs' : '', e && e.mine ? 'is-mine' : ''],
                                    title: e ? SB.time.fmt(d, 'short') + ': ' + e.label : null, aria: { label: e ? SB.time.fmt(d, 'long') + ', ' + e.label : SB.time.fmt(d, 'long') } }, [
          h('b', { text: String(SB.time.date(d).d) }), e && !e.open ? h('i', { text: e.label }) : null
        ]));
      }
      return h('div', { class: 'fp-cal' }, [
        h('div', { class: 'fp-cal-grid', role: 'group', aria: { label: L('seeCal') + ', ' + r.name } }, cells),
        h('p', { class: 'fp-line', text: !tick ? L('calLook') : (pick.length ? L('calPick') : L('calNone')) })
      ]);
    }
    function calTick(roomId, d, on) {
      return h('button', { type: 'button', class: 'fp-cal-d fp-cal-tick pz-hl is-open is-theirs' + (on ? ' is-on' : ''), role: 'checkbox', data: { fk: 'cal-' + roomId + '-' + d },
                           aria: { checked: on ? 'true' : 'false', label: SB.time.fmt(d, 'long') }, on: { click: function () {
        var cur = (draft.pick && draft.pick[roomId] ? draft.pick[roomId] : []).slice(), i = cur.indexOf(d);
        if (i >= 0) cur.splice(i, 1); else cur.push(d);
        if (!draft.pick) draft.pick = {};
        draft.pick[roomId] = cur.sort(function (a, b) { return a - b; });
        render();
      } } }, [h('b', { text: String(SB.time.date(d).d) }), on ? gpic('TICK', 14, 'ct' + d, 'fp-cal-mark') : null]);
    }

    /* ---------------- on a message: a room's answer, or trouble with its choices ---------------- */

    function msgExtras(s, m, c) {
      var out = [], a = m.refs && m.refs.askId && s.asks ? s.asks[m.refs.askId] : null, o, t, sh;
      if (a && a.kind === 'ROOM_DATES' && a.offer && a.showId) {
        o = (safe(function () { return SB.Rooms.offers(s, a.showId); }, []) || []).filter(function (x) { return x.askId === a.id; })[0];
        if (o) out.push(offerCard(s, o, a.showId));
        /* "tell me soon" on a night that is over reads as over */
        sh = s.shows ? s.shows[a.showId] : null;
        if (sh && sh.status === 'PLAYED') out.push(h('p', { class: 'ph-sys ph-over', text: L('playedOffer') }));
      }
      t = SB.Card && SB.Card.trouble ? safe(function () { return SB.Card.trouble(s, m.id); }, null) : null;
      if (t && t.open) out.push(troubleCard(t));
      return out;
    }
    function troubleCard(t) {
      return h('div', { class: 'fp-trouble', role: 'group', aria: { label: L('reply') } }, (t.choices || []).map(function (ch, i) {
        return tab('tr-' + t.messageId + '-' + ch.id, ch.label || ch.id, function () {
          var r = act(function (x) { return SB.Card.answerTrouble(x, t.messageId, ch.id); });
          if (r && r.ok !== false && r.text) SB.UI.toast(r.text, 'info');
        }, { hot: i === 0, sub: ch.likely || null, aria: (ch.label || ch.id) + (ch.likely ? '. ' + ch.likely : '') });
      }));
    }

    /** What you found out about this band, from the week's records, and anything worth knowing: notes in the margin. */
    function marginNotes(s, q, rv) {
      var bid = q.bandId, log = (s.week && s.week.log) || [], notes = [], seen = {};
      if (bid) log.forEach(function (r) {
        var key = r && r.learned && r.learned.key ? String(r.learned.key) : '';
        if (!r || r.t !== 'NOTE' || !r.text || seen[r.text] || key.indexOf('vet:') === 0) return;   // the checks say these on their own rows
        if (key.indexOf(':' + bid + ':') < 0 && key.slice(-(bid.length + 1)) !== ':' + bid) return;
        seen[r.text] = 1; notes.push({ text: r.text, day: r.day });
      });
      if (!notes.length && !(rv.flags && rv.flags.length)) return null;
      return h('section', { class: 'ph-sec ph-margin', aria: { label: L('notes') } }, [
        kicker(L('notes')),
        notes.map(function (nt, i) {
          return h('p', { class: 'ph-note pz-paper ph-cut' + (i % 3) }, [num(nt.day) ? h('b', { text: up(SB.time.fmt(nt.day, 'md')) + '  ' }) : null, nt.text]);
        }),
        (rv.flags || []).map(function (fl) { return h('div', { aria: { label: L('flags') + ': ' + fl.text } }, hotNote(fl.text)); })
      ]);
    }

    function dealWords(ask) {
      var shape = ask.shape || 'DOOR';
      return word('deal.' + shape + '.words', word('deal.' + shape + '.name', shape.toLowerCase()), { amount: ask.guarantee || 0, pct: Math.round((ask.pct == null ? 1 : ask.pct) * 100) });
    }

    /* ---------------- the fringe of replies under the thread ---------------- */

    function dock(s, c) {
      var q = c.req, d = decisionFor(s, c), ask = counterAsk(s, c), tabs = [], note = null, f, b, why, bb;
      if (d) {
        tabs = (d.options || []).slice(0, 4).map(function (o, i) {
          return tab('dec' + i, o.label || '', function () { if (o.enabled !== false) act(function (x) { return SB.Week.decide(x, d.id, o.id); }); },
                     { n: String(i + 1), disabled: o.enabled === false, option: o.id, aria: o.label || '', hot: i === 0 });
        });
        return h('div', { class: 'ph-fringe ph-dock', role: 'group', aria: { label: d.title || L('reply') }, on: { keydown: function (e) {
          var n = parseInt(e.key, 10), o = (d.options || [])[n - 1];
          if (o && o.enabled !== false && n >= 1 && n <= 4) { e.preventDefault(); e.stopPropagation(); act(function (x) { return SB.Week.decide(x, d.id, o.id); }); }
        } } }, tabs);
      }
      /* a local band you have not added yet: they go in your band stack only when you say so (user 2026-11-24) */
      bb = bandFor(s, c);
      if (bb && bb.local && SB.Bands.inStack && !SB.Bands.inStack(s, bb.id)) {
        tabs.push(tab('addband', L('addBand'), function () {
          var r = act(function (x) { return SB.Bands.addToStack(x, bb.id); });
          if (r && r.ok !== false) SB.UI.toast(L('addedBand', { name: bb.name }), 'info');
        }, { aria: L('addBandL', { name: bb.name }) }));
      }
      if (ask) {
        tabs.push(tab('counter', L('takeIt'), function () {
          var p = Object.assign({}, ask.payload || {}, { acceptCounter: ask.id });
          delete p.inPerson;
          act(function (x) { return SB.Mail.ask(x, ask.kind, ask.toId, p); });
        }, { hot: true, aria: L('counter') + ' ' + L('takeIt') }));
      }
      if (q && !goneQ(q) && view !== 'pass' && !passQueued(s, q)) {
        /* spec 15: one clear next step, by where the request stands */
        f = flowOf(s, q); b = f.b;
        if (f.stage === 'VET') {
          why = b ? safe(function () { var g = SB.Vet.gate(s, b.id); return g && g.ok === false && !(g.code === 'NOT_VETTED' && findLeft(f)) ? g.why : ''; }, '') : '';
          note = why || null;
          if (findLeft(f)) tabs.push(findLocked(findLeft(f)));
          tabs.push(passTab(s, q, false));
          tabs.push(promiseTab(s, q, b));
        } else if (f.stage === 'FLAG') {
          if (draft.sure) {
            note = L('anywaySure');
            tabs.push(tab('anyway-yes', L('anywayYes'), function () {
              draft.sure = false;
              act(function (x) { return SB.Vet.gate(x, b.id, { anyway: true }); });
            }, { aria: L('anywayYes') }));
            tabs.push(tab('anyway-no', L('anywayNo'), function () { draft.sure = false; render(); }, { hot: true, aria: L('anywayNo') }));
          } else {
            tabs.push(passTab(s, q, true));
            tabs.push(tab('warn', costTag(L('warnBtn'), warnHours()), function () {
              var r = act(function (x) { return SB.Vet.warn(x, b.id); });
              if (r && r.ok !== false && r.text) SB.UI.toast(r.text, 'info');
            }, { done: f.vet && f.vet.warned != null, disabled: f.vet && f.vet.warned != null, aria: L('warnBtn') }));
            tabs.push(link('anyway', up(L('anyway')), function () { draft.sure = true; render(); }));
          }
        } else if (f.stage === 'ROOMS') {
          var asked = !!(f.show && safe(function () { return SB.Rooms.askable(s, f.show.id).some(function (r) { return !!r.asked; }); }, false));
          var rvq = safe(function () { return SB.Requests.view(s, q.id); }, null), od = rvq && !f.show ? ownDate(s, rvq, q) : null;
          if (od) tabs.push(tab('join-bill', L('putOnBill'), function () {
            var r = act(function (x) { return SB.Requests.joinShow(x, q.id, od.own); });
            if (r && r.ok !== false) SB.UI.toast(L('joinedBill', { band: b ? b.name : '', date: SB.time.fmt(od.day, 'long') }), 'info');
            else if (r && r.text) SB.UI.toast(r.text, 'info');
          }, { hot: true, aria: L('putOnBillL', { band: b ? b.name : '' }) }));
          tabs.push(tab('find-room', L(asked ? 'askAnother' : 'findRoom'), function () { view = 'rooms'; draft.cal = null; render(); },
                        { hot: !asked && !od, tut: 'find-room', ref: q.id, aria: L('findRoomL') }));
          tabs.push(passTab(s, q, false));
          tabs.push(promiseTab(s, q, b));
        } else if (f.stage === 'BOOKED') {
          tabs.push(tab('tell', costTag(L('tell'), mailHours()), function () {
            act(function (x) { return SB.Mail.tellBand(x, q.id, { anyway: f.anyway }); });
          }, { hot: true, tut: 'tell-band', ref: q.id, aria: L('tellL', { band: b ? b.name : '' }) }));
          if (f.show) tabs.push(link('deal', L('changeDeal'), function () { SB.UI.go('show', { showId: f.show.id, row: 'deal' }); }, { tut: 'change-deal' }));
        } else if (f.stage === 'TOLD' && f.show && f.show.status !== 'PLAYED') {
          tabs.push(tab('notebook', L('openNotebook'), function () { SB.UI.go('show', { showId: f.show.id }); }, { hot: true, tut: 'open-notebook', ref: q.id, aria: L('openNotebook') }));
        }
      }
      tabs = tabs.filter(Boolean);
      /* the no is queued: it says so at the top of the dock, where the PASS button was */
      if (q && view === 'page' && passQueued(s, q)) return h('div', { class: 'ph-fringe ph-dock fp-dock', role: 'group', aria: { label: L('reply') } }, [
        h('p', { class: 'fp-dock-why fp-dock-passed', role: 'status', text: L('passedLine') })
      ].concat(tabs));
      if (!tabs.length && !note) return null;
      return h('div', { class: 'ph-fringe ph-dock fp-dock', role: 'group', aria: { label: L('reply') } }, [
        note ? h('p', { class: 'fp-dock-why', text: note }) : null
      ].concat(tabs));
    }
    /* one press is a short, kind no, sent now ("say it another way" was taken off 2026-11-24) */
    /* the short no is queued and goes out tonight */
    function passQueued(s, q) { return queuedFor(s, { req: q, msgs: [], key: 'q:' + q.id }).some(function (o) { return o.action === 'PASS' || o.kind === 'PASS'; }); }
    function passTab(s, q, big) {
      var queued = passQueued(s, q);
      if (queued) return null;     // the no is already on its way: no second PASS
      return tab('PASS', L('pass'), function () {
        var r = act(function (x) { return SB.Mail.reply(x, q.id, 'PASS', { tone: 'SHORT' }); });
        /* round 4 (G21): stay on the page or the chat the player was on; the dock says the no is on its way */
        if (r && r.ok !== false) { draft = {}; render(); }
      }, { done: queued, big: !!big, hot: !!big, tut: 'req-pass', ref: q.id, aria: L('pass') });
    }
    /* a local band asking for a show can be told "I'll get you on something" (SB.Card.promise) */
    function promiseTab(s, q, b) {
      var made;
      if (!b || q.kind !== 'LOCAL_ASK' || !SB.Card || !SB.Card.promise) return null;
      made = SB.Card.promises ? safe(function () { return SB.Card.promises(s).some(function (p) { return p.bandId === b.id; }); }, false) : false;
      return tab('promise', L('promise'), function () {
        var r = act(function (x) { return SB.Card.promise(x, b.id); });
        if (r && r.ok !== false) SB.UI.toast(r.text || L('promised', { band: b.name }), 'info');
      }, { done: made, disabled: made, tut: 'promise', ref: q.id, aria: made ? L('promised', { band: b.name }) : L('promiseL', { band: b.name }) });
    }

    function showFor(s, q) {
      var id, x;
      for (id in (s.shows || {})) { x = s.shows[id]; if (x.requestId === q.id && x.status !== 'CANCELLED') return x; }
      return null;
    }
    function mailHours() { return SB.Config.MAIL && num(SB.Config.MAIL.hours) ? SB.Config.MAIL.hours : 0.5; }
    function costTag(label, hours) { return SB.Clock && SB.Clock.tag ? SB.Clock.tag(label, hours) : label; }

    /* ---------------- pass ---------------- */

    function passView(s, c) {
      var q = c.req, text;
      if (!draft.tone) draft.tone = 'SHORT';
      text = safe(function () { return SB.text.has('requests.pass.' + draft.tone) ? SB.text.line('requests.pass.' + draft.tone, SB.Mail.passSlots ? SB.Mail.passSlots(s, q.id) : {}, null) : SB.text.line('requests.compose.PASS', {}, null); }, '');
      return h('div', { class: 'ph-sheet' }, [
        h('section', { class: 'ph-sec', aria: { label: L('tone') } }, [kicker(L('tone')),
          fringe('ph-fringe--tones', L('tone'), Object.keys(SB.Enums.PASS_TONE).map(function (k) {
            return tab('tone-' + k, L('tones.' + k), function () { draft.tone = k; render(); }, { on: draft.tone === k, pressed: draft.tone === k ? 'true' : 'false' });
          }))]),
        myBubble(text, null),
        passedNote(),
        tab('send-pass', L('sendPass'), function () {
          var r = act(function (x) { return SB.Mail.reply(x, q.id, 'PASS', { tone: draft.tone }); });
          if (r && r.ok !== false) { view = 'page'; draft = {}; render(); }
        }, { big: true })
      ]);
    }

    /* ---------------- open where asked ---------------- */

    /* the thread of a message for this show that needs an answer from the player (a band's request, a counter, a room's offer), or null */
    function needingThread(s, sh) {
      var needs = safe(function () { return SB.Mail.needsYou(s); }, []) || [], i, n, a, m, key = null;
      for (i = 0; i < needs.length && !key; i++) {
        n = needs[i]; a = s.asks ? s.asks[n.id] : null; m = n.msgId ? safe(function () { return SB.Mail.message(s, n.msgId); }, null) : null;
        if (n.k === 'REQUEST') { if (sh.requestId === n.id) key = 'q:' + n.id; }
        else if ((n.k === 'DATES' || n.k === 'COUNTER' || n.k === 'NEED_BY') && a && a.showId === sh.id) key = m ? keyOf(s, m) : (a.requestId ? 'q:' + a.requestId : null);
        else if (m && m.refs && m.refs.showId === sh.id) key = keyOf(s, m);
      }
      /* the band's own page is where a show that came from a request is worked: the room's answer is on it too */
      if (key && sh.requestId && convOf(s, 'q:' + sh.requestId)) key = 'q:' + sh.requestId;
      if (key && !convOf(s, key)) key = null;
      return key;
    }

    /* params: { messageId } opens its thread; { requestId } a band's request; { tab: 'feed', showId } THE FEED (the
     * ratings run ends there); { view: 'rooms', showId } the room list for a show (FIND A ROOM on the notebook's page) */
    if (params && params.messageId) {
      safe(function () { var s = st(), m = SB.Mail.message(s, params.messageId); if (m) openConv(keyOf(s, m)); }, null);
    } else if (params && /^feed$/i.test(String(params.tab || ''))) {
      pane = 'FEED'; feedShow = params.showId || null; feedAfter = !!params.after; viaFeed = params.via === 'feed';
    } else if (params && ((params.view === 'rooms' && params.showId) || params.rooms)) {
      if (params.rooms && !params.showId) params = { view: 'rooms', showId: params.rooms, days: params.days };   // the show page sends { rooms: showId }
      safe(function () {
        var s = st(), sh = s && s.shows ? s.shows[params.showId] : null, key;
        if (!sh) return;
        /* round 4 (G23): the room list opens only for a show that really needs a room. A show that has one, or has a message
         * waiting for you, opens on that message (or the list of messages) */
        key = needingThread(s, sh);
        if (sh.roomId || sh.status !== 'DRAFT' || key) { if (key) openConv(key); return; }
        if (sh.requestId && convOf(s, 'q:' + sh.requestId)) { convKey = 'q:' + sh.requestId; view = 'rooms'; }
        else { roomShow = sh.id; view = 'rooms'; }
      }, null);
    } else if (params && params.requestId) {
      safe(function () { if (convOf(st(), 'q:' + params.requestId)) openConv('q:' + params.requestId, 'page'); }, null);
    }
    if (!drawn) render();
    return { update: render, unmount: function () { alive = false; dropFeed(); if (ro) { try { ro.disconnect(); } catch (e) { /* fine */ } ro = null; } } };
  }

  /** a rubber stamp: a double box and stencil capitals, crooked, in one ink */
  function stampMark(text, color, rot, seed, top) {
    var k = K(), big = String(text), w = Math.max(80, k.markerWidth(big, 22, { vary: 0.08, tilt: 3 }) + 30, top ? k.typeWidth(top, 10) + 24 : 0), ht = top ? 62 : 38, out = '';
    out += k.rect(4, 4, w - 8, ht - 8, { seed: seed + 'o', sw: 3, stroke: color, wob: 1 }) + k.rect(9, 9, w - 18, ht - 18, { seed: seed + 'i', sw: 1.2, stroke: color, wob: 0.8 });
    if (top) out += k.type(top, w / 2, 24, 10, { anchor: 'middle', fill: color, bold: true });
    out += k.marker(big, w / 2, top ? 50 : 29, top ? 20 : 17, { anchor: 'middle', fill: color, seed: seed, vary: 0.08, tilt: 3, maxWidth: w - 20 });
    return '<g opacity=".9" transform="rotate(' + rot + ' ' + f1(w / 2) + ' ' + f1(ht / 2) + ') translate(0 ' + (top ? 6 : 0) + ')">' + out + '</g>';
  }
  function stampW(text, top) { var k = K(); return Math.max(80, k.markerWidth(String(text), 22, { vary: 0.08, tilt: 3 }) + 30, top ? k.typeWidth(top, 10) + 24 : 0); }

  /** stamps(x): what you owe if nobody comes and where you break even, rubber-stamped on the slip, and what the owing is
   *  made of in one plain line under the stamps. x = { total, lines: [{ label, amount }], breakEven }. The total is
   *  SB.Forecast.owe's "promised" where the show exists, the same number the notebook prints (round 4, G36). */
  function stamps(x) {
    var parts = x && x.lines ? x.lines.map(function (l) { return (l.label || String(l.cat).toLowerCase()) + ' ' + money(l.amount || 0); }).join(' \u00b7 ') : '',
        a = x && num(x.total) ? money(x.total) : '?', be = x && num(x.breakEven) ? L('paidN', { n: x.breakEven }) : null,
        ta = up(L('ifNobody')), tb = up(L('breakEven'));
    return h('div', { class: 'ph-owed' }, [
      h('div', { class: 'ph-stamps', role: 'img', title: parts || null, data: { total: x && num(x.total) ? String(x.total) : '' },
                 aria: { label: L('ifNobody') + ' ' + a + (be ? '. ' + L('breakEven') + ' ' + be : '') + (parts ? '. ' + parts : '') } }, [
        pic(stampMark(a, ink('brick'), -4, 'sa', ta), stampW(a, ta), 80),
        be ? pic(stampMark(up(be), ink('ballpointBlue'), 3, 'sb', tb), stampW(up(be), tb), 80) : null
      ]),
      parts ? h('p', { class: 'ph-sys ph-owed-parts', text: parts }) : null
    ]);
  }

  SB.UI.screen('inbox', { rail: 'inbox', title: 'ui.inbox.title', full: false, mount: mount });
})(SB);
