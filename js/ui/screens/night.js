/* Scene Booker — ui/screens/night.js (UI-B)
 * The show night: the lamp clicks off and the desk is swapped for the door. You work the door all night: a flat lay seen
 * from above, the same photocopied paste-up as the desk, the surface the room gives you (a lectern, a card table, the end
 * of a bar, a tailgate...) under one small light. On it: the clicker (the door count), the drink, the cash box, the set
 * list and a cheap watch, the marker and the hand stamp. Past its top edge, in the dark, the room as heads by generation.
 * Posts land as scraps at the edge; a decision is a note slid onto the surface with tear-off tabs; at the end the cash
 * box is emptied into the envelope line by line.
 * Spec: design/spec/07-desk.md 2, 2b and 3 ("a show night clicks the lamp off"). The screen stages the records
 * Night.begin / next / settle return; it reads Shows.view, Forecast.card, Night.settleView, Jobs.forShow and the show's
 * public fields, and changes state only through SB.UI.act. No rule is computed here: every figure came in a record or a view.
 * The look of the door is drawn from the room (its kind, a seed from its id, its sketch, curfew and ages), never from a rule.
 */
(function (SB) {
  'use strict';

  SB.Content.ui.night = {
    title: 'Show night',
    loading: 'Getting the night ready.',
    noShow: 'There is no show to run here.',
    notYet: 'This show is not confirmed, so there is no night to run.',
    toWeek: 'Back to the desk', toRatings: 'See how it went',
    open: 'Open the doors',
    skip: 'Skip to settle',
    skipAhead: 'Skip ahead',
    doorsAt: 'Doors {t}',
    bill: 'On the bill',
    callLine: 'You guessed {lo} to {hi}.',
    parLine: 'Most {dow}s there draw about {par}.',
    timeline: 'The set list',
    hardStop: 'The music has to stop by {t}.',
    curfew: 'the room\'s curfew',
    loadIn: 'load-in',
    doors: 'doors',
    door: 'Door count',
    heads: 'in the room',
    throughDoor: 'On the clicker',
    inRoom: 'In the room now',
    clickSay: 'The clicker says {n}. {room} are in the room right now.',
    clickSayAll: 'The clicker says {n}, and nobody has left yet.',
    whereDoors: 'Doors',
    whereSet: 'Set {n} of {total}',
    whereBetween: 'After set {n} of {total}',
    whereOver: 'The night is over',
    whereLoad: 'Load-in',
    slipHead: 'What you did',
    sheetName: 'The pay sheet',
    sheetHat: 'Gas money at the door brought {n}.',
    sheetOrder: 'In the order the money goes out.',
    rowRoom: 'The room', rowSound: 'Sound', rowSecurity: 'Security', rowTouring: 'Touring band', rowLocal: 'Local band', rowYou: 'You keep',
    asAgreed: 'as agreed',
    asAgreedWhy: 'as agreed: {why}',
    fixedAmt: '{n}, fixed',
    upfrontLine: 'Already paid up front: {up}. Tonight: {tonight}.',
    expectsLabel: 'They expect:',
    expectsUnknown: '?',
    stepLess: 'Pay {name} {n} less',
    stepMore: 'Pay {name} {n} more',
    stepOut: '{n} tonight',
    stepExtraTouring: 'extra gas money',
    lessTends: 'Paying a band less than it expects tends to cost you: they remember it when you ask them back.',
    nothingTends: 'Paying a band nothing when it expected something tends to cost you the next yes.',
    leftForYou: 'What\'s left is yours',
    payAll: 'Pay everybody',
    payAllCost: 'Pay everybody',
    sheetShort: 'The door does not cover what was agreed. Pick how you cover it.',
    /* round 4 bigger moves (B3): the box is counted before anybody is paid, and the rows are numbered in the order the money goes out */
    sheetGap: 'The door is {door}. You promised {promised}. {gap} comes from you.',
    sheetCovered: 'The box covers everybody you promised.',
    rowNo: '{n}.',
    paidStamp: 'PAID',
    payFailed: 'That did not go through.',
    turnedAway: '{n} turned away at the door',
    squeezed: '{n} squeezed in',
    cashBox: 'Cash box',
    cashPending: 'not counted yet',
    hat: 'and gas money',
    heat: 'Heat',
    posts: 'Posts',
    postHeld: 'a post went up',
    now: 'Now',
    nowSet: '{band} is on. {present} here.',
    nowDoors: 'Doors are open. {heads} so far. The night runs on its own from here, and if something needs you, a note slides onto the table.',
    nowDoorsPlain: 'Doors are open. {heads} so far. The night runs on its own from here.',
    nowOver: 'The last set is done.',
    nowWait: 'Waiting for the doors.',
    roomLabel: 'The room from the door',
    roomText: '{heads} in the room: {k} kids, {m} in the middle, {o} old heads.',
    kids: 'kids',
    middle: 'middle',
    old: 'old heads',
    envelope: 'Settle up',
    result: 'How it went',
    after: 'After the night',
    yourName: 'Your name',
    standing: 'The town\'s standing',
    reload: 'The night picks up where you left it.',
    stageLine: 'Something changed',
    needsYou: 'needs you',
    short: 'short {gap}',
    youLine: 'You',
    tonight: 'Tonight',
    full: 'full',
    beer: 'Beer', soda: 'Soda', coffee: 'Coffee',
    drinkSay: 'The {drink}, yours for the night, so you have something in your hand at the door. {n} sets in.',
    watchSay: 'Watch: stand in the back and see how the set goes. It\'s {t}.',
    stamp: 'Stamp',
    marker: 'Marker',
    stampSay: 'Stamp: everybody gets a stamp on the hand at the door, and you mark an X on the hands of anyone under 21 with the marker.',
    stampSay21: 'Stamp: everybody gets a stamp on the hand at the door, so you can tell who paid.',
    setsSay: '{n} on the bill. {cur}',
    cashSay: 'The cash box: {cash}.',
    cashSayPending: 'The cash box: counted at the end of the night.',
    counterSay: '{n} in the room: {k} kids, {m} in the middle, {o} old heads.',
    watch: 'Watch',
    peak: 'best set',                 // both on the set list, beside the set's time: four bands have to fit that sheet
    heatSay: 'loud: {n}/100',
    cannot: 'can\'t:',
    keepCustom: 'Pay {who} their usual share',
    keepMore: 'Pay {who} more than usual',
    keepNone: 'Give {who} everything left',
    whoLocals: 'the locals', whoTouring: 'the touring band',
    youKeep: 'you keep {n}', youKeepRest: '{who} split {rest}, you keep {n}',
    endUp: 'up {n}', endDown: 'down {n}', endEven: 'even',
    /* round 3: the clicker is yours, the call at the doors, the stamps, both counts, one receipt */
    clickMine: 'Your clicker says {n}.',
    clickHint: 'It counts on its own, but a loose door misses a few. Press it when you see somebody slip past.',
    callHead: 'Call the night',
    callHint: 'Free. Call it before you see the count. It stays here until you do or the first set is over.',
    guessIs: 'Your guess: {lo} to {hi}',
    callLight: 'Light', callAbout: 'About right', callPacked: 'Packed',
    calledIt: 'You called it {word}.',
    stampKilled: 'Killed it', stampGood: 'Good room', stampNobody: 'Nobody watched',
    /* round 4 (Q4, G8): ONE count leads the settle, the people who paid ("44 paid × $7 = $308 in the box"). Every other count
     * (the clicker, everybody through the door, the room at its fullest) goes in one sentence of one small note under it, which
     * always ends on the loose-door line. note1/2/3 join the parts that are known; a count that is null is left out. */
    paidLine: '{paid} paid × {price} = {sale} in the box',
    noteClickMine: 'your clicker says {n}',
    noteClickAuto: 'the clicker counted {n} on its own',
    noteCame: '{n} came through the door in all',
    noteCameComps: '{n} came through the door in all once you count the {comps} on the guest list',
    notePeak: 'the room was fullest at {n}',
    note1: '{a}.', note2: '{a}, and {b}.', note3: '{a}, {b}, and {c}.',
    looseDoor: 'A door count is always a little loose. People slip past while you make change, and that\'s normal.',
    receipt: 'The night in money',
    rcDoor: 'The door took', rcPaidOut: 'Paid out', rcShare: 'Your share', rcSpent: 'Spent before the night',
    rcMade: 'You made {n}', rcLost: 'You lost {n}', rcEven: 'You broke even',
    doorTook: 'The door took',
    trustUsual: 'Nobody will think twice about it.',
    trustMore: 'They\'ll notice they got more than usual.',
    trustNone: 'The bands will remember you gave them everything left.',
    awayNote: 'The room was full: {n} people couldn\'t get in.',
    coachSound: 'Sound was {cost}, {share}. {fix}',
    shareHalf: 'about half of the door', shareThird: 'about a third of the door', shareQuarter: 'about a quarter of the door',
    coachDoor: 'A {price} door would have left you {net}.',
    coachFriend: 'A friend on sound would have left you {net}.',
    doorLine: '{paid} paid × {price} = {sale}',
    doorSlipped: 'less {n}: you were off the door and some people walked in',
    doorHat: 'plus {n}: gas money at the door',
    doorTheft: 'less {n}: taken from the box',
    doorDonation: '{n} came in and the hat took {gross}',
    owedPaid: 'owed {owed}, paid {paid}',
    youPay: 'you pay {n}', bandGets: 'the band gets {n}', localsGet: 'the locals get {n}', roomGets: 'the room gets {n}',
    hatBrings: 'gas money at the door brings {n}', leftUnpaid: '{n} left unpaid',
    tear: 'tear one off',
    lineN: 'the line: {n}',
    lineGone: 'the line: gone home',
    onNow: 'on now: {band}',
    lightsUp: 'lights up · {t}',
    soundcheck: 'soundcheck: {band} · doors {t}',
    openL1: 'Open the',
    openL2: 'doors',
    leaveL1: 'Back to',
    leaveL2: 'the desk',
    /* round 4 (G13): each band's row on the pay sheet shows its sum, from the settle's own figures */
    payShare: '{pct}% of the {base} left after {costs} = {amount}',
    payShareDoor: '{pct}% of the {base} the door took = {amount}',
    payShareNone: '{pct}% of what was left after {costs}, and nothing was left',
    payShareDoorNone: '{pct}% of what the door took, and the door took nothing',
    payPromised: 'promised {amount}',
    payPlus: 'promised {amount}, plus {share} as their share of what was left',
    payNothing: 'nothing was promised, and anything you add is extra',
    payCut: 'their cut of what was left after the promises = {amount}',
    payCutNone: 'promised a cut of what was left after the promises, and nothing was left',
    costRoom: 'the room', costSound: 'sound', costSecurity: 'security',
    and: 'and',
    /* round 4 (G13, G7): under the receipt's bold line. A loss says where the money went, biggest first, and the sentence adds up
     * (the door less every part named is the loss). A night that made money after spending says how "you keep" becomes "you made". */
    wentLost: 'The door took {door}. {list}, so {lost} came from you.',
    wentFirstTo: '{n} went to {who}', wentFirstOn: '{n} went on {what}',
    wentTo: '{n} to {who}', wentOn: '{n} on {what}',
    wentRest: '{n} on everything else',
    wentPromised: 'as promised',
    wentUpfront: 'the bands up front',
    pocketOf: '{n} of that came out of your own pocket to pay everybody what you promised.',
    pocketAll: 'All of it came out of your own pocket to pay everybody what you promised.',
    keepMade: 'You keep {keep} tonight. {spent} had already gone out on {what}, so the show made you {made}.',
    keepMadeTo: 'You keep {keep} tonight. {spent} had already gone to {who}, so the show made you {made}.',
    keepMadeMany: 'You keep {keep} tonight. {spent} had already gone out before the night, so the show made you {made}.',
    keepEven: 'You keep {keep} tonight. {spent} had already gone out before the night, so the show came out even.',
    /* round 4 (G17): an answer to a night card that did not go through says so, and the card comes back */
    noGo: 'That didn\'t go through. Try it again.',
    cardWaits: 'The note on the table is still waiting for your answer.',
    /* round 4 (G41): the doors sign names both times, so a band's "we'll be there at 6" is not read as the doors */
    signTimes: 'LOAD-IN {load} · DOORS {doors}'
  };

  function L(key, ctx) { return SB.text.label('ui.night.' + key, ctx); }
  function h(tag, attrs, kids) { return SB.UI.h(tag, attrs, kids); }
  function K() { return SB.DeskKit; }
  function D() { return SB.UI.cuDraw; }
  function game() { return SB.UI.game(); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function f(n) { return Math.round(n * 10) / 10; }
  function money(n) { return SB.text.money ? SB.text.money(n || 0) : '$' + Math.round(n || 0); }
  function has(key) { try { return SB.text.has('strings.' + key) || SB.text.has(key); } catch (e) { return false; } }
  function word(key, fb, ctx) { return has(key) ? SB.text.label(key, ctx) : (fb === undefined ? '' : fb); }
  function lower(k) { return String(k || '').toLowerCase().replace(/_/g, ' '); }
  function clock(m) { try { return SB.time.clock(m); } catch (e) { return ''; } }

  var NIGHT_TYPES = { NIGHT_START: 1, TICK: 1, ARRIVALS: 1, SET_START: 1, SET_END: 1, LEAVES: 1, POST: 1, INCIDENT: 1, NIGHT_END: 1 };
  /* The night plays at about MS_PER_MIN of real time per minute of show time (a gap never longer than GAP_MAX), so a two-to-four
   * band night takes about 45 to 90 seconds at normal speed; between counts people come in a few at a time (ARRIVE_STEPS). */
  var MS_PER_MIN = 280, GAP_MAX = 9000, ARRIVE_STEPS = 14;
  var BASE_DELAY = { TICK: 650, ARRIVALS: 500, SET_START: 900, SET_END: 700, LEAVES: 800, CHOICE: 0, POST: 500, INCIDENT: 900, NIGHT_START: 600, NIGHT_END: 900, SETTLE_LINE: 420, SETTLE_DONE: 500 };
  var TONER = '#141413', PAPER = '#f4f2ea', BONE = '#e7ddc4';
  var W = 1280, HT = 800;
  /* how long a decision's answer stays on the table before the night moves on (ms at normal speed), and the pay sheet's rule of thumb */
  var HOLD_MS = 3600;
  /* the call at the doors stays on the table at least this long, in real time, before set 1 ending takes it away */
  var CALL_HOLD_MS = 25000;
  /* a set's stamp (SB.Night.stampOf) and the words on it */
  var STAMPS = { KILLED: 'stampKilled', GOOD: 'stampGood', NOBODY: 'stampNobody' };
  /* round 4 (G41): load-in is this many minutes before the doors. move to config (the night's own timeline in
   * js/engine/show/night.js puts its load-in tick at doors - 60; the show carries no load-in time before the night begins) */
  var LOAD_IN_LEAD = 60;

  function reducedMotion() {
    var p = null, m = false;
    try { p = SB.UI.prefs && SB.UI.prefs.get('motion'); } catch (e) { p = null; }
    if (p === 'reduce') return true;
    if (p === 'full') return false;
    try { m = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e2) { m = false; }
    return m;
  }
  function speedK() {
    var p = null;
    try { p = SB.UI.prefs && SB.UI.prefs.get('speed'); } catch (e) { p = null; }
    return p === 'fast' ? 0.35 : (p === 'slow' ? 1.5 : 1);
  }

  /* ---------------------------------------------------------------- */
  /* the model the staging builds up, one record at a time             */
  /* ---------------------------------------------------------------- */

  function freshModel() {
    return { par: null, call: null, cap: null, started: false, heads: 0, byGen: [0, 0, 0], turnedAway: null, sets: [], current: null, phase: 'gather',
             now: null, marks: [], ticker: [], posts: [], incidents: [], ended: false, lines: [], settled: false, live: '', arrived: 0, door: 0, room: 0, gone: 0, hasDoor: false, left: 0, bandLine: '', click: 0, miss: 0, hasClick: false };
  }

  function apply(m, r) {
    var set, i;
    if (num(r.at)) m.now = r.at;
    /* every night record carries the door (through it so far) and the room (in it now); older saves carry neither */
    if (num(r.door) && num(r.room)) { m.door = r.door; m.room = r.room; m.gone = Math.max(0, r.door - r.room); m.hasDoor = true; }
    /* and what the clicker counts by itself (click) with the few a loose door has missed so far (miss); older saves carry neither */
    if (num(r.click) && num(r.miss)) { m.click = r.click; m.miss = r.miss; m.hasClick = true; }
    switch (r.t) {
      case 'NIGHT_START': m.started = true; m.par = r.par; m.call = r.call; m.cap = r.cap; break;
      case 'TICK': if (r.text) m.ticker.push({ at: r.at, text: r.text }); if (num(r.at)) m.marks.push({ at: r.at, text: r.text }); break;
      case 'ARRIVALS': m.arrived += Math.max(0, (r.heads || 0) - m.heads); m.heads = r.heads; m.byGen = (r.byGen || [0, 0, 0]).slice();
        if (!num(r.door) && m.hasDoor) { m.door = m.heads; m.room = Math.max(0, m.heads - m.gone); }
        break;
      case 'LEAVES': m.left += num(r.count) ? r.count : 0; if (r.text) m.ticker.push({ at: r.at, text: r.text }); break;
      case 'SET_START':
        m.current = { n: r.set, bandId: r.bandId, name: r.name || '', start: r.at, end: null, present: r.present, energy: null, peak: false, stamp: '' };
        m.sets.push(m.current); m.phase = 'set'; m.bandLine = '';
        if (num(r.present)) m.heads = r.present;
        m.live = L('nowSet', { band: r.name || '', present: num(r.present) ? r.present : m.heads });
        if (r.text) m.ticker.push({ at: r.at, text: r.text });
        break;
      case 'SET_END':
        for (i = m.sets.length - 1; i >= 0; i--) if (m.sets[i].n === r.set) { set = m.sets[i]; break; }
        if (set) { set.end = r.at; set.energy = r.energy; set.peak = !!r.peak; set.fill = r.fill; set.stamp = STAMPS[r.stamp] ? r.stamp : ''; }
        if (r.byGen) m.byGen = r.byGen.slice();
        if (num(r.present)) m.heads = r.present;
        m.phase = 'change';
        if (r.text) m.ticker.push({ at: r.at, text: r.text });
        /* the true line about the band that just played is what the strip says for this moment (B4) */
        m.bandLine = typeof r.bandLine === 'string' ? r.bandLine : '';
        break;
      case 'POST': m.posts.push(r.text || L('postHeld')); break;
      case 'INCIDENT': m.incidents.push({ at: r.at, kind: r.kind, q: r.q, text: r.text || '' }); break;
      case 'NIGHT_END': m.ended = true; m.phase = 'leave'; m.turnedAway = r.turnedAway; if (num(r.heads)) m.heads = r.heads; break;
      case 'SETTLE_LINE': m.lines.push({ k: r.k, label: r.label || '', toId: r.toId || null, amount: r.amount, owed: num(r.owed) ? r.owed : r.amount, paid: r.amount, running: r.running }); break;
      case 'SETTLE_DONE': m.settled = true; break;
      default: break;
    }
  }

  function modelFrom(records) {
    var m = freshModel();
    (records || []).forEach(function (r) { apply(m, r); });
    return m;
  }

  /* ---------------------------------------------------------------- */
  /* drawing helpers                                                   */
  /* ---------------------------------------------------------------- */

  function costText(c) {
    var chip = (SB.Content.ui.c && SB.Content.ui.c.chip) || {}, k = c.k, v = c.v, label = chip[k] !== undefined ? chip[k] : lower(k), val, sg;
    function sgn(n) { n = Math.round(n * 10) / 10; return (n > 0 ? '+' : (n < 0 ? '−' : '')) + Math.abs(n); }
    if (k === 'MONEY') val = Array.isArray(v) ? money(Math.abs(v[0])) + '–' + money(Math.abs(v[1])) : money(Math.abs(Number(v) || 0));
    else if (Array.isArray(v)) val = sgn(Number(v[0])) + '…' + sgn(Number(v[1]));
    else if (num(Number(v))) val = sgn(Number(v));
    else val = '?';
    if (k === 'MONEY') { sg = Array.isArray(v) ? (v[0] + v[1]) / 2 : Number(v); val = (sg < 0 ? '−' : '+') + val; }
    return [label, c.who || '', val].filter(Boolean).join(' ');
  }

  /* ---------------------------------------------------------------- */
  /* the door: what the room gives you to work on                      */
  /* ---------------------------------------------------------------- */

  /* The look of the room's door, from its kind and a seed from its id: the surface, its damage, the light, the drink.
   * Everything here is appearance; nothing is a rule. */
  function doorLook(room, show) {
    var id = room && room.id ? room.id : 'x', kind = room && room.kind ? room.kind : 'DIY', r = K().rng('door:' + id), sketch = room && num(room.sketch) ? room.sketch : 10,
        noBooze = !!(room && (room.owner === 'CHURCH_CONTACT' || /no alcohol/i.test(room.note || ''))), ages = show && show.door ? show.door.ages : 'ALL', v = Math.floor(r.next() * 4), light, drink;
    var LIGHTS = { HOUSE: ['porch', 'clamp'], DIY: ['trouble', 'string'], HALL: ['tube'], BAR: ['neon'], CLUB: ['clamp', 'neon'], SHOP: ['tube', 'clamp'], OUTDOOR: ['flash'], BIG: ['clamp'] };
    light = (LIGHTS[kind] || ['clamp'])[Math.floor(r.next() * (LIGHTS[kind] || ['clamp']).length)];
    /* an all-ages door never has beer on the table: soda or coffee only */
    drink = noBooze ? 'coffee' : (kind === 'HALL' || kind === 'SHOP' || ages === 'ALL' ? (r.next() < 0.5 ? 'soda' : 'coffee') : 'beer');
    return { kind: kind, seed: id, v: v, light: light, rough: sketch >= 30, sketch: sketch, drink: drink, allAges: ages === 'ALL',
             curfew: room && num(room.curfew) ? room.curfew : null, neon: ['blue', 'pink', 'mint'][Math.floor(r.next() * 3)], r: r };
  }

  /* the pieces on the table are SB.NightScene's (js/art/nightscene.js): the doorway sheet with the line and the band
   * through the door (cut-out photos through the photocopier), the clicker, the tin, the stamp, the watch, the drink */
  function NS() { return SB.NightScene; }
  function rulesFor(id) {
    var list = (SB.Content.strings && SB.Content.strings.flyer && SB.Content.strings.flyer.rules) || [], r, a, b;
    if (list.length < 2) return list.slice();
    r = SB.rng.make('rules:' + id); a = Math.floor(r.next() * list.length); b = (a + 1 + Math.floor(r.next() * (list.length - 1))) % list.length;
    return [list[a], list[b]];
  }

  /* ---------------------------------------------------------------- */
  /* round 4: the settle's words                                       */
  /* ---------------------------------------------------------------- */
  /* Each takes the receipt (SB.Night.receipt), the settle view (SB.Night.settleView) or one row of it, and gives back words.
   * They change nothing and draw nothing. Exported as SB.NightSettle so test/unit/settle4.test.js can read them. */

  function cap1(t) { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); }
  function listed(xs) { return xs.length < 2 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' ' + L('and') + ' ' + xs[xs.length - 1]; }
  function sumOf(xs) { return xs.reduce(function (a, x) { return a + (num(x.amount) ? x.amount : 0); }, 0); }
  var COST_WORD = { ROOM: 'costRoom', SOUND: 'costSound', SECURITY: 'costSecurity' };

  /* the counts the settle prints: the receipt's heads; without them (an engine or a result from before round 4) the settle
   * view's door block, the same numbers by their old names */
  function headsFor(rc, v) {
    var d = v && v.door ? v.door : null;
    if (rc && rc.heads) return rc.heads;
    if (!d || !num(d.paid)) return null;
    return { paid: d.paid, price: d.donation ? null : (num(d.price) ? d.price : null), sale: d.donation ? null : (num(d.sale) ? d.sale : null),
             comps: num(d.comps) ? d.comps : (num(v.comps) ? v.comps : null), came: num(d.came) && d.came > 0 ? d.came : (num(v.came) && v.came > 0 ? v.came : null),
             clicker: v.clicker && num(v.clicker.n) ? v.clicker.n : null, peak: num(v.roomPeak) && v.roomPeak > 0 ? v.roomPeak : null, donation: !!d.donation };
  }
  /* The one line in big type: "44 paid × $7 = $308 in the box". o.slipped: some of that never reached the box (the player was
   * off the door), so the line stops at the sum and the lines under it finish it. A donation door keeps its own line (o.gross). */
  function paidLine(hd, o) {
    o = o || {};
    if (!hd || !num(hd.paid)) return '';
    if (hd.donation) return L('doorDonation', { n: num(hd.came) && hd.came > 0 ? hd.came : hd.paid, gross: money(o.gross || 0) });
    if (!num(hd.price) || !num(hd.sale)) return '';
    return L(o.slipped ? 'doorLine' : 'paidLine', { paid: hd.paid, price: money(hd.price), sale: money(hd.sale) });
  }
  /* Every other count in one sentence, ending on the approved line: "Your clicker says 41, 46 came through the door in all, and
   * the room was fullest at 39. A door count is always a little loose. ..." A count that is not known is left out; with none
   * known there is no note. A donation door's headline already says who came in. */
  function countsNote(hd, mine) {
    var parts = [];
    if (!hd) return '';
    if (num(hd.clicker)) parts.push(L(mine ? 'noteClickMine' : 'noteClickAuto', { n: hd.clicker }));
    if (num(hd.came) && hd.came > 0 && !hd.donation) parts.push(num(hd.comps) && hd.comps > 0 ? L('noteCameComps', { n: hd.came, comps: hd.comps }) : L('noteCame', { n: hd.came }));
    if (num(hd.peak) && hd.peak > 0) parts.push(L('notePeak', { n: hd.peak }));
    if (!parts.length) return '';
    return cap1(L('note' + Math.min(3, parts.length), { a: parts[0], b: parts[1] || '', c: parts[2] || '' })) + ' ' + L('looseDoor');
  }
  /* The worked line under a band's row (G13). r: a TOURING or LOCAL row of the settle view v; deal: the show's deal (Shows.view);
   * slot: the band's slot on the bill; why: the row's "as agreed: ..." line, kept when the sum cannot be shown.
   * CHECK FIRST result: the percentage is exposed (deal.pct) and the base is not: the view has "The door took" (door.total) and
   * the room, sound and security rows, and no figure for what the share was taken of. So a share is printed as a sum only when
   * the door less those rows, times the percentage, comes out to the row's own figure to the dollar; otherwise the row keeps
   * `why`. Nothing here decides what anybody is paid. (The view should carry rows[].pct and rows[].base: then this is one read.) */
  function payLine(v, r, deal, slot, why) {
    var up = num(r.upfront) ? r.upfront : 0, whole = (num(r.agreed) ? r.agreed : 0) + up, total = v && v.door && num(v.door.total) ? v.door.total : null;
    var off = 0, costs = [], plus = 0, shape = deal ? deal.shape : null, pct, shown, base, guar, fee;
    if (slot && slot.pay === 'SHARE' && r.who === 'LOCAL') return whole > 0 ? L('payCut', { amount: money(whole) }) : L('payCutNone');
    ((v && v.rows) || []).forEach(function (x) { if (COST_WORD[x.who] && num(x.agreed) && x.agreed > 0) { off += x.agreed; costs.push(L(COST_WORD[x.who])); } });
    /* a touring band on a share of a door that left nothing was still promised its share: say the share, and that it came to nothing */
    if (!(whole > 0) && r.who === 'TOURING' && deal && (shape === 'DOOR' || shape === 'HAT' || shape === 'VERSUS') && num(deal.pct) && deal.pct > 0)
      return L(costs.length && !(shape === 'DOOR' && deal.afterCosts === false) ? 'payShareNone' : 'payShareDoorNone', { pct: f(Math.min(1, deal.pct) * 100), costs: listed(costs) });
    if (!(whole > 0)) return L('payNothing');
    if (r.who === 'TOURING' && deal) {
      guar = num(deal.guarantee) ? Math.max(0, Math.round(deal.guarantee)) : 0;
      pct = num(deal.pct) ? Math.max(0, Math.min(1, deal.pct)) : null;
      if ((shape === 'DOOR' || shape === 'HAT' || shape === 'VERSUS') && pct !== null && total !== null) {
        base = shape === 'DOOR' && deal.afterCosts === false ? total : Math.max(0, total - off);
        shown = f(pct * 100);
        if (Math.round(pct * base) === whole && Math.round(shown / 100 * base) === whole && !(shape === 'VERSUS' && guar >= whole))
          return L(base === total ? 'payShareDoor' : 'payShare', { pct: shown, base: money(base), costs: listed(costs), amount: money(whole) });
      }
      ((v && v.lines) || []).forEach(function (l) { if (l.toId === r.bandId && l.k === 'SHARE' && l.agreed && num(l.amount)) plus += l.amount; });
      if (shape !== 'DOOR' && shape !== 'HAT' && guar > 0 && whole - plus === guar) return plus > 0 ? L('payPlus', { amount: money(guar), share: money(plus) }) : L('payPromised', { amount: money(guar) });
      return why || L('asAgreed');
    }
    fee = slot && (slot.pay === 'FLAT' || slot.pay === 'GAS') && num(slot.fee) ? Math.max(0, Math.round(slot.fee)) : null;
    if (fee !== null ? fee === whole : !!(r.expects && r.expects.agreed)) return L('payPromised', { amount: money(whole) });
    return why || L('asAgreed');
  }
  /* receipt.went with what the player has moved on the sheet since: deltas [{ who, label, d }] go on that band's part (a band
   * paid nothing so far gets one), and the list is biggest first again */
  function wentWith(went, deltas) {
    var list = (went || []).map(function (w, i) { return { label: w.label, amount: w.amount, who: w.who, at: i }; });
    (deltas || []).forEach(function (x) {
      var hit = null;
      if (!x || !num(x.d) || x.d === 0) return;
      list.forEach(function (w) { if (!hit && w.who === x.who && w.label === x.label) hit = w; });
      if (hit) hit.amount += x.d; else list.push({ label: x.label, amount: x.d, who: x.who, at: list.length });
    });
    list = list.filter(function (w) { return w.amount > 0; });
    list.sort(function (a, b) { return (b.amount - a.amount) || (a.at - b.at); });
    return list.map(function (w) { return { label: w.label, amount: w.amount, who: w.who }; });
  }
  function wentItem(w, first, promised) {
    var n = money(w.amount), t;
    if (w.who === 'SPENT' && !/up front/i.test(w.label || '')) t = L(first ? 'wentFirstOn' : 'wentOn', { n: n, what: w.label || '' });
    else t = L(first ? 'wentFirstTo' : 'wentTo', { n: n, who: w.who === 'SPENT' ? L('wentUpfront') : (COST_WORD[w.who] ? L(COST_WORD[w.who]) : (w.label || '')) });
    return t + (promised ? ' ' + L('wentPromised') : '');
  }
  /* "The door took $105. $120 went to X as promised, $80 to sound and $40 on everything else, so $135 came from you."
   * The two or three biggest parts are named and the rest is one figure, so the sentence adds up: the door less every part is
   * the loss. promised(w) -> true when that part is a band paid exactly what it was promised (said once). '' when it would not add up. */
  function lossLine(door, went, lost, promised) {
    var n = went.length <= 3 ? went.length : 2, said = false, items, rest;
    if (!went.length || Math.round(door - sumOf(went)) !== -lost) return '';
    if (went.length > 3 && sumOf(went.slice(2)) > went[1].amount) n = 3;
    rest = sumOf(went.slice(n));
    items = went.slice(0, n).map(function (w, i) {
      var p = !said && (w.who === 'TOURING' || w.who === 'LOCAL') && typeof promised === 'function' && !!promised(w);
      if (p) said = true;
      return wentItem(w, i === 0, p);
    });
    if (rest > 0) items.push(L('wentRest', { n: money(rest) }));
    return L('wentLost', { door: money(door), list: listed(items), lost: money(lost) });
  }
  /* "You keep $60 tonight. $10 had already gone out on printing, so the show made you $50." */
  function keepLine(share, rc) {
    var made = Math.round(share - rc.spentBefore), one = rc.spent && rc.spent.length === 1 ? rc.spent[0] : null, ctx = { keep: money(share), spent: money(rc.spentBefore), made: money(made) };
    if (made === 0) return L('keepEven', ctx);
    if (!one || !one.label) return L('keepMadeMany', ctx);
    if (/up front/i.test(one.label)) { ctx.who = L('wentUpfront'); return L('keepMadeTo', ctx); }
    ctx.what = one.label;
    return L('keepMade', ctx);
  }
  /* The sentence under the receipt's bold line. share: what the player keeps as the sheet stands (the receipt's share when left
   * out); went: receipt.went, or wentWith() of it. A loss says where the money went and, when some of it was a gap covered on
   * the night, that this is part of the same loss and no second one. A night that made money after spending joins "you keep"
   * to "you made". Nothing to say otherwise. */
  function whyLine(rc, share, went, promised) {
    var made, out = [], t;
    if (!rc) return '';
    share = num(share) ? share : rc.share; went = went || rc.went || [];
    made = Math.round(share - rc.spentBefore);
    if (made < 0) {
      t = lossLine(rc.door, went, -made, promised);
      if (t) out.push(t);
      /* said once the night is paid out: before that the gap is still the player's to cover one way or another (the tabs under the sheet) */
      if (t && rc.settled && rc.pocket > 0) out.push(rc.pocket >= -made ? L('pocketAll') : L('pocketOf', { n: money(rc.pocket) }));
    } else if (rc.spentBefore > 0 && share > 0) out.push(keepLine(share, rc));
    return out.join(' ');
  }
  /* "LOAD-IN 6:00 · DOORS 7:00" for doors at `doors` minutes */
  function signTimes(doors) {
    function hm(m) { var t = clock(m); return /:/.test(t) ? t : (t ? t + ':00' : ''); }
    return num(doors) ? L('signTimes', { load: hm(doors - LOAD_IN_LEAD), doors: hm(doors) }) : '';
  }
  SB.NightSettle = { headsFor: headsFor, paidLine: paidLine, countsNote: countsNote, payLine: payLine, wentWith: wentWith, lossLine: lossLine, keepLine: keepLine, whyLine: whyLine, signTimes: signTimes, LOAD_IN_LEAD: LOAD_IN_LEAD };

  /* ---------------------------------------------------------------- */
  /* the screen                                                        */
  /* ---------------------------------------------------------------- */

  SB.UI.screen('night', {
    rail: null, title: 'ui.night.title', full: true,
    mount: function (root, params) {
      var S0 = game(), showId = params && params.showId, show = S0 && S0.shows ? S0.shows[showId] : null;
      var model = freshModel(), queue = [], flushing = false, stop = null, timer = null, view = null, savedView = null, fcard = null, photo = null,
          stageRecs = [], doorCache = null, phase = 'init', stopKey = '', alive = true, look = null, onResize = null, said = '', toRatings = false, ratingsTimer = null;
      var seenLines = 0, heroKey = '', heroLast = { gross: 0, net: 0 }, lastHeads = 0, lastCash = 0, ro = null;
      /* round 3: the player's own door count (a press counts one person in), whether the settle has been told it, and what the
       * band said as it was paid (asked once for each band, so the line does not change when the sheet is drawn again) */
      var mine = { n: 0, taps: 0, pressed: false }, settleSent = false, looseNow = false, bandSay = {}, callKey = '', callW = null, callSeenAt = null, callTimer = null, callHidAt = null, callAway = false;
      if (show && show.night && show.night.clicker && show.night.clicker.mine && num(show.night.clicker.n)) mine = { n: show.night.clicker.n, taps: num(show.night.clicker.taps) ? show.night.clicker.taps : show.night.clicker.n, pressed: true };
      function F() { return SB.Finish; }
      /* the hero has the light: while a decision or the doors wait, the rest of the table sits back */
      function quiet(on) { el.classList.toggle('is-quiet', !!on); }
      var region = {};
      var el = h('section', { class: 'nt sb-stage' + (reducedMotion() ? ' is-still' : ''), data: { show: showId || '', 'mv-exit': 'wipe' } });
      root.appendChild(el);
      el.addEventListener('keydown', function (e) { cardKey(e); });

      function S() { return game(); }
      /* the clicker counts everybody through the door; the room is who is still in it (older saves have one number for both) */
      function doorN() { return model.hasDoor ? model.door : (model.heads || 0); }
      /* what the clicker shows: what it counts by itself, and one more for each press that caught somebody the loose door missed */
      function clickN() { return model.hasClick ? model.click + Math.min(mine.n, model.miss) : doorN(); }
      function roomN() { return model.hasDoor ? model.room : (model.heads || 0); }
      function curShow() { var s = S(); return s && s.shows ? s.shows[showId] : null; }
      function roomOf() { return view && view.room ? view.room : null; }

      /* ---------- staging ---------- */
      function delayOf(r) {
        var d = BASE_DELAY[r.t];
        if (d === undefined) return 0;
        if (reducedMotion()) return r.t === 'SET_START' ? 1400 : 0;
        return Math.round(d * speedK());
      }
      function clearTimer() { if (timer) { try { clearTimeout(timer); } catch (e) { /* none */ } timer = null; } }
      /* what has been staged so far (the clock and the count), so arrivals can be spread over the minutes before them */
      var staged = { at: null, heads: 0, byGen: [0, 0, 0], door: 0, room: 0 };
      function spreadArrivals(r) {
        var mid, from = staged.heads, to = num(r.heads) ? r.heads : from, t0 = num(staged.at) ? staged.at : (num(r.at) ? r.at - 30 : null), n, k, f, g, gens;
        if (!num(r.at) || !num(t0) || to - from < 2 || r.at <= t0) return;
        n = Math.min(ARRIVE_STEPS, to - from);
        for (k = 1; k < n; k++) {
          f = k / n; gens = [];
          for (g = 0; g < 3; g++) gens.push(Math.round(staged.byGen[g] + ((r.byGen || [0, 0, 0])[g] - staged.byGen[g]) * f));
          mid = { t: 'ARRIVALS', at: Math.round(t0 + (r.at - t0) * f), heads: gens[0] + gens[1] + gens[2], byGen: gens, between: true };
          if (num(r.door) && num(r.room)) { mid.door = Math.round(staged.door + (r.door - staged.door) * f); mid.room = Math.max(0, Math.round(staged.room + (r.room - staged.room) * f)); if (mid.room > mid.door) mid.room = mid.door; }
          queue.push(mid);
        }
      }
      function stage(records) {
        (records || []).forEach(function (r) {
          if (!r || !(NIGHT_TYPES[r.t] || (r.t === 'CHOICE' && r.text) || r.t === 'SETTLE_LINE' || r.t === 'SETTLE_DONE' || r.t === 'STAGE')) return;
          if (r.t === 'ARRIVALS' && !reducedMotion()) spreadArrivals(r);
          queue.push(r);
          if (num(r.at)) staged.at = r.at;
          if (num(r.door) && num(r.room)) { staged.door = r.door; staged.room = r.room; }
          if (r.t === 'ARRIVALS' && num(r.heads)) { staged.heads = r.heads; staged.byGen = (r.byGen || [0, 0, 0]).slice(); }
          else if ((r.t === 'SET_START' || r.t === 'SET_END') && num(r.present)) staged.heads = r.present;
        });
        pump();
        if (queue.length) paintButtons();       // the skip button is there while the night plays out
      }
      function step() {
        var r = queue.shift(), nx, gap, h0;
        if (!r) return 0;
        h0 = model.heads;
        if (r.t !== 'CHOICE') clearSlip();
        if (r.t === 'CHOICE') { slip(r); return flushing ? 0 : Math.max(2500, Math.round(HOLD_MS * speedK())); }
        if (r.t === 'STAGE') stageRecs.push(r); else apply(model, r);
        try { if (SB.Sfx && !flushing) SB.Sfx.night(r, (model.heads || 0) - (h0 || 0)); } catch (e0) { /* the sound is a courtesy */ }
        paint(r);
        /* the time to the next thing on the night's clock, so the sets take their time and people visibly arrive */
        nx = queue[0];
        gap = !reducedMotion() && nx && num(nx.at) && num(r.at) && nx.at > r.at ? Math.min(GAP_MAX, (nx.at - r.at) * MS_PER_MIN) * speedK() : 0;
        return Math.max(delayOf(r), Math.round(gap));
      }
      /* a tour is up (js/ui/tour.js: the door's plays before the doors open): the night holds until it is put away */
      function touring() { try { return !!(SB.UI.tour && SB.UI.tour.active && SB.UI.tour.active()); } catch (e) { return false; } }
      function pump() {
        var d;
        if (timer || !alive) return;
        if (queue.length && touring()) { timer = setTimeout(function () { timer = null; pump(); }, 300); return; }
        if (queue.length) playing(true);
        while (queue.length) {
          d = step();
          if (d > 0) { timer = setTimeout(function () { timer = null; pump(); }, d); return; }
        }
        drained();
      }
      function flush() {
        clearTimer();
        flushing = true;
        try { while (queue.length) step(); } finally { flushing = false; }
        drained();
      }
      function playing(on) {
        var b = typeof document !== 'undefined' && document.body;
        if (!b || b.classList.contains('nt-playing') === !!on) return;
        b.classList.toggle('nt-playing', !!on);
        if (!on && SB.UI.story && SB.UI.story.retape) SB.UI.story.retape();      // the guide's line can come back now
      }
      function drained() {
        playing(false); paintStop(); paintButtons();
        if (toRatings && phase === 'settled' && !queue.length && alive) { toRatings = false; ratingsTimer = setTimeout(function later() { ratingsTimer = null; if (alive && touring()) { ratingsTimer = setTimeout(later, 300); return; } if (alive) goRatings(); }, 1400); }
      }
      /* the rating screens come after the settle when they exist (another lane writes them); otherwise the old "how it went" stays */
      function ratingsHere() { return !!(SB.UI && SB.UI.screens && SB.UI.screens.ratings) || !!(SB.UI && typeof SB.UI.hasScreen === 'function' && SB.UI.hasScreen('ratings')); }
      function goRatings() { try { SB.UI.go('ratings', { showId: showId }); } catch (e) { SB.log('warn', 'night', 'ratings: ' + String(e && e.message)); } }

      /* ---------- actions ---------- */
      function begin() {
        var r = SB.UI.act(function (s) { return SB.Night.begin(s, showId); });
        if (!r) return;
        phase = 'night'; stop = r.stop || null;
        build();
        stage(r.records);
      }
      /* where the night itself says it is (the show's own stop): what the screen goes back to when an answer does not go through */
      function nightAt() { var sh = curShow(); return sh && sh.night && sh.night.at ? sh.night.at : null; }
      function choose(optionId, decId) {
        var dec = stop && stop.decision, r, bad, same;
        if (!dec || (decId && decId !== dec.id)) return;     // a tab of a note already torn: the night has moved on
        /* the torn note goes at once: it is not left on the surface while the night's records play out under it */
        stopKey = 'torn:' + dec.id; quiet(false);
        if (region.stop) { SB.UI.clear(region.stop); region.stop.className = 'nt-at nt-at--stop'; }
        callHide(false);
        r = SB.UI.act(function (s) { return SB.Night.next(s, showId, { decisionId: dec.id, optionId: optionId }); });
        /* round 4 (G17, "all leave me on the same card"): the answer threw, was refused, came back with no stop, or handed the same
         * card back. The card does not come back silently: one line says it did not go through (a refusal's own reason is toasted
         * by SB.UI.act), the screen takes the night's own stop again in case the two had come apart, and the note is laid back
         * down at once with its tabs live. */
        bad = !r || r.ok === false || !r.stop;
        same = !bad && r.stop.kind === 'DECISION' && !!r.stop.decision && r.stop.decision.id === dec.id;
        if (bad || same) {
          if (!(r && r.ok === false && r.why)) { try { if (SB.UI.toast) SB.UI.toast(L('noGo'), 'no'); } catch (e) { /* the note still comes back */ } }
          stop = nightAt() || (same ? r.stop : stop);
          stopKey = '';
          if (r && r.ok !== false && r.records && r.records.length) stage(r.records);
          paintStop(true); paintButtons(); paintCall();
          return;
        }
        stop = r.stop; stopKey = '';
        stage(r.records);
        paintStop();
        paintCall();
      }
      function skip() {
        var r = SB.UI.act(function (s) { return SB.Night.auto(s, showId, { untilSettle: true }); }), sh = curShow();
        if (!r) return;
        stop = sh && sh.night ? sh.night.at : stop; stopKey = '';
        stage(r.records);
        flush();
      }
      function settle(choice) {
        var r;
        try { savedView = SB.Night.settleView(S(), showId); } catch (e) { savedView = null; }
        r = SB.UI.act(function (s) { return SB.Night.settle(s, showId, choice); });
        if (!r || r.ok === false) return r;
        stop = null; stopKey = '';
        phase = 'settled';
        toRatings = ratingsHere();
        stage(r.records);
        paintStop();
        return r;
      }
      function leave() {
        var stages = stageRecs.slice();
        SB.UI.go('desk');
        stages.forEach(function (r) {
          var close = function () {}, kids = [h('h2', { class: 'cb-typed nt-stage-h', text: r.text || L('stageLine') })];
          if (r.opens && r.opens.length) kids.push(h('ul', { class: 'nt-stage-list' }, r.opens.map(function (o) { return h('li', { class: 'cb-typed', text: o }); })));
          kids.push(D().act(L('toWeek'), L('toWeek'), 'stage-ok', function () { close(); }));
          try { close = SB.UI.card(h('div', { class: 'sb-stage-card cb-piece cb-stock-bone nt-stagecard' }, kids), {}); } catch (e) { /* the card is a courtesy */ }
        });
      }
      /* round 4 (G17): a card that needs an answer is on the table (c3's show 3: "Watch" and the set list were pressed for the
       * card's own answers, and the night "would not move"). A table thing pressed then still says its line, and says the note
       * is waiting; and 1 to 4 answer the card from anywhere on the night, not only with the keyboard on its tabs (the listener
       * is set where the screen is built). */
      function cardUp() { try { return !!(stop && stop.kind === 'DECISION' && region.stop && region.stop.querySelector('.nt-note')); } catch (e) { return false; } }
      function say(t) { said = cardUp() ? t + ' ' + L('cardWaits') : t; paintNow(); }
      function cardKey(e) {
        var n, tabs;
        if (!e || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !cardUp()) return;
        if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target.tagName || ''))) return;
        n = parseInt(e.key, 10);
        if (!(n >= 1 && n <= 4)) return;
        tabs = region.stop.querySelectorAll('.nt-note .nt-tab');
        if (!tabs[n - 1] || tabs[n - 1].disabled) return;
        e.preventDefault();
        tabs[n - 1].click();
      }
      /* what your answer did, on a slip in the middle of the table, held for a few seconds before the night moves on */
      function slip(r) {
        var host = region.slip;
        if (!host) return;
        SB.UI.clear(host);
        host.appendChild(h('div', { class: 'fn-slip cb-piece cb-stock-bone', role: 'status', aria: { live: 'polite' } }, [
          h('p', { class: 'fn-slip-head', text: L('slipHead') }),
          h('p', { class: 'cb-typed fn-slip-text', text: r.text || '' })
        ]));
      }
      function clearSlip() { if (region.slip && region.slip.firstChild) SB.UI.clear(region.slip); }

      /* ---------- the working objects ---------- */
      function settling() { return phase === 'settled' || model.ended || !!(curShow() && curShow().status === 'PLAYED'); }
      function hhmm(m) { var t = clock(m); return /:/.test(t) ? t : (t ? t + ':00' : '--:--'); }
      function put(host, x) { (Array.isArray(x) ? x : [x]).forEach(function (e) { if (e) host.appendChild(e); }); }
      function bandNames() { return (view ? view.bands : []).map(function (b) { return (b.band && b.band.name) || ''; }); }
      /* how many are still out front: an appearance only, from the town's number and the count so far */
      function lineCount() {
        var base = num(model.par) ? model.par : (fcard && fcard.par && num(fcard.par.heads) ? fcard.par.heads : 20);
        if (settling()) return 0;
        if (!model.started) return Math.max(2, Math.min(8, Math.round(base / 4)));
        return Math.max(0, Math.min(8, Math.round((base - (model.heads || 0)) / 4)));
      }
      function paintCrowd() {
        var room = roomOf(), sx = settling(), cur = model.current && model.phase === 'set' ? model.current : null, n = lineCount(), names = bandNames(), sh = curShow();
        if (!region.door || !photo) return;
        photo.paint({ room: NS().doorKind(room), phase: sx ? 'settle' : (cur ? 'set' : 'doors'), band: cur ? cur.name : (names[0] || ''), bands: names,
                      seed: String((S() && S().seed) || ''), paper: NS().paperFor(room ? room.id : showId), line: n },
          L('roomLabel') + (room && room.name ? ', ' + room.name : '') + ': ' + L('roomText', { heads: roomN(), k: model.byGen[0], m: model.byGen[1], o: model.byGen[2] }));
        SB.UI.clear(region.door);
        put(region.door, NS().parts.label(String(n > 0 ? L('lineN', { n: n }) : (sx ? L('lineGone') : L('lineN', { n: 0 }))).toUpperCase(), 'lineLbl', sx));
        put(region.door, NS().parts.label((cur ? L('onNow', { band: cur.name }) : (sx ? (model.ended && num(model.now) ? L('lightsUp', { t: clock(model.now) }) : L('nowOver')) :
          L('soundcheck', { band: names[0] || '', t: sh && sh.bill && num(sh.bill.doors) ? clock(sh.bill.doors) : '' }))).toUpperCase(), 'onLbl', sx, true));
        if (region.live) region.live.textContent = model.live || '';
      }
      function paintSetList() {
        var host = region.setlist, sh = curShow(), bands = view ? view.bands : [], doors = sh && sh.bill ? sh.bill.doors : null, room = roomOf(), sx = settling(),
            curfew = room && num(room.curfew) ? room.curfew : null, loadIn = null, cur = model.current && model.phase === 'set' ? model.current.name : '', t = num(model.now) ? hhmm(model.now) : '--:--', d;
        if (!host) return;
        model.marks.forEach(function (mk) { if (num(doors) && mk.at < doors && loadIn === null) loadIn = clock(mk.at); });
        d = { title: word('ui.c.bill', L('timeline')), doors: num(doors) ? L('doorsAt', { t: clock(doors) }).toUpperCase() + (loadIn ? '   ' + L('loadIn') + ' ' + loadIn : '') : '',
              stop: curfew !== null ? L('hardStop', { t: clock(curfew) }).toUpperCase() : '',
              bands: bands.map(function (b, i) {
                var played = model.sets[i] || null, on = !!(played && !num(played.end)), done = !!(played && num(played.end)), st = played ? played.start : b.start;
                return { start: num(st) ? hhmm(st) : '', name: (b.band && b.band.name) || '', state: on ? 'on' : (done ? 'done' : 'next'),
                         note: done && num(played.energy) ? L('heatSay', { n: Math.round(played.energy * 100) }) + (played.peak ? ' · ' + L('peak') : '') : '' };
              }) };
        SB.UI.clear(host);
        put(host, NS().parts.setList(d, L('timeline') + ': ' + d.bands.map(function (b) { return b.start + ' ' + b.name + (b.state === 'on' ? ', ' + L('now').toLowerCase() : ''); }).join(', ') + (d.stop ? '. ' + d.stop : ''),
          function () { say(L('setsSay', { n: bands.length, cur: cur ? L('nowSet', { band: cur, present: model.heads }) : '' })); }, sx));
        put(host, whereStrip(bands.length));
        stampRows(host, bands);
        paintWatch();
      }
      /* a set that has ended is stamped on its row (B4): the rubber stamp the file already draws (SB.UI.cuDraw.stamp) */
      function stampRows(host, bands) {
        var rows;
        try { rows = host.querySelectorAll ? host.querySelectorAll('.nc-sl-band') : []; } catch (e) { return; }
        bands.forEach(function (b, i) {
          var played = model.sets[i], key = played && num(played.end) ? STAMPS[played.stamp] : null, t, w, li = rows[i];
          if (!key || !li) return;
          t = L(key).toUpperCase(); w = Math.round(D().stampW(t, 10)) + 6;
          li.appendChild(h('span', { class: 'nt-setstamp nt-setstamp--' + lower(played.stamp), role: 'img', aria: { label: L(key) } }, D().art(D().stamp(t, 3, 2, 10, { rot: -3 }), w, 24)));
        });
      }
      /* where you are in the night: which set and what time (only an appearance: it reads what the records said) */
      function whereStrip(total) {
        var n = model.sets.length, w, t = num(model.now) ? hhmm(model.now) : '';
        if (settling()) w = L('whereOver');
        else if (!model.started) w = L('whereLoad');
        else if (model.phase === 'set' && model.current) w = L('whereSet', { n: model.current.n || n, total: total });
        else if (n > 0) w = L('whereBetween', { n: n, total: total });
        else w = L('whereDoors');
        return h('p', { class: 'fn-where nc-piece', data: { tut: 'night-where' }, aria: { live: 'polite' }, text: (w + (t && !settling() ? ' · ' + t : '')).toUpperCase() });
      }
      function paintWatch() {
        var t = num(model.now) ? hhmm(model.now) : '--:--';
        if (!region.watch) return;
        SB.UI.clear(region.watch);
        put(region.watch, NS().parts.thing({ kind: 'watch', art: { time: t }, name: 'watch', cls: 'nt-watch nc-watch', label: L('watch') + ' ' + (num(model.now) ? clock(model.now) : ''),
          onClick: function () { say(L('watchSay', { t: t })); } }, settling()));
      }
      function cashFigure() {
        var sh = curShow(), sv, gross = null, hat = null;
        if (doorCache) { gross = doorCache.gross; hat = doorCache.hat; }
        if (model.ended && !doorCache && phase !== 'settled') { try { sv = SB.Night.settleView(S(), showId); if (sv && sv.door && num(sv.door.gross)) { gross = sv.door.gross; hat = sv.door.hat; doorCache = { gross: gross, hat: hat }; } } catch (e) { sv = null; } }
        if (gross === null && sh && sh.result && sh.result.door) { gross = sh.result.door.gross; hat = sh.result.door.hat; }
        return { gross: gross, hat: hat };
      }
      /* the door count and the cash count up (three held frames) when they change; a flush just sets them */
      function countChip(host, to, from, fmt) {
        var n = host.querySelector('.nc-chip span');
        if (!n || flushing || !F() || to === from) return;
        F().countUp(n, to, { from: from, fmt: fmt });
      }
      /* a press counts one person in (only while the night is on); the number is the player's own, sent to the settle when it begins */
      function pressClicker() {
        var b;
        if (phase === 'night' && model.started && !settling()) {
          /* a press only catches somebody the loose door has missed so far; the clicker never reads over the people who came */
          mine.pressed = true; mine.taps += 1;
          if (model.door > 0 && mine.n < model.miss) mine.n += 1;
          say(L('clickMine', { n: clickN() }));
          paintDoor();
          try { b = region.counter && region.counter.querySelector('.nt-counter'); if (b && b.focus) b.focus({ preventScroll: true }); } catch (e) { /* fine */ }
        } else say(model.hasDoor && doorN() > roomN() ? L('clickSay', { n: clickN(), room: roomN() }) : L('clickSayAll', { n: clickN() }));
      }
      function paintDoor() {
        var host = region.counter, c = cashFigure(), dN = clickN(), rN = roomN(), roomSay = model.hasDoor && doorN() > rN ? L('clickSay', { n: dN, room: rN }) : L('clickSayAll', { n: dN }), cash = c.gross === null ? '?' : money(c.gross) + (num(c.hat) && c.hat > 0 ? ' +' + money(c.hat) : ''), sx = settling(), P = NS().parts,
            sayCash = c.gross === null ? L('cashSayPending') : L('cashSay', { cash: money(c.gross) + (num(c.hat) && c.hat > 0 ? ' ' + L('hat') + ' ' + money(c.hat) : '') }),
            counterSay = L('counterSay', { n: model.heads, k: model.byGen[0], m: model.byGen[1], o: model.byGen[2] }) + (num(model.cap) && model.cap > 0 && model.heads > model.cap ? ' ' + L('squeezed', { n: model.heads }) + '.' : '') + (model.ended && model.turnedAway > 0 ? ' ' + L('turnedAway', { n: model.turnedAway }) + '.' : ''),
            par = num(model.par) ? model.par : (fcard && fcard.par && num(fcard.par.heads) ? fcard.par.heads : null),
            call = model.call || (fcard && fcard.call ? fcard.call : null), cap = num(model.cap) && model.cap > 0 ? model.cap : (fcard && num(fcard.cap) && fcard.cap > 0 ? fcard.cap : null),
            drinkSay = L('drinkSay', { drink: L(look.drink).toLowerCase(), n: model.sets.length }), aria = [], live = phase === 'night' && model.started && !sx;
        if (!host) return;
        SB.UI.clear(region.counter); SB.UI.clear(region.cash); SB.UI.clear(region.drink); SB.UI.clear(region.call);
        put(region.counter, P.thing({ kind: 'clicker', art: { count: clickN() }, name: 'clicker', cls: 'nt-counter nc-clicker',
          label: L('throughDoor') + ': ' + (mine.pressed ? L('clickMine', { n: dN }) : roomSay) + (live ? ' ' + L('clickHint') : ''), onClick: pressClicker }, sx));
        put(region.counter, P.chip(L('throughDoor').toUpperCase(), String(dN), 'doorChip'));
        countChip(region.counter, dN, lastHeads, String);
        lastHeads = dN;
        /* the smaller number beside it: who is in the room now (it drops when people step out or go home). round 4 (Q4, G8): it is
         * put away once the settle begins: the night is over, and one more head count beside the pay sheet is what made the money
         * hard to read ("I can't tell which one I'm paid from") */
        if (!sx) put(region.counter, h('p', { class: 'fn-room nc-piece', data: { tut: 'door-room' }, aria: { label: L('inRoom') + ': ' + rN } }, [
          h('span', { class: 'fn-room-k', text: L('inRoom').toUpperCase() }), h('strong', { class: 'fn-room-n', text: String(rN) })]));
        put(region.counter, P.strip(model.byGen[0] + ' ' + L('kids') + ' · ' + model.byGen[1] + ' ' + L('middle') + ' · ' + model.byGen[2] + ' ' + L('old'), 'gens', sx));
        if (num(par)) aria.push(parWords(par));
        if (call) aria.push(L('callLine', { lo: call.lo, hi: call.hi }));
        if (cap) aria.push(SB.text.label('ui.c.cap', { n: cap }));
        if (model.ended && model.turnedAway > 0) aria.push(L('turnedAway', { n: model.turnedAway }));
        if (aria.length) put(region.call, P.tally({ parLabel: num(par) ? parWords(par) : '', par: num(par) ? par : null, callLabel: call ? L('callLine', { lo: call.lo, hi: call.hi }) : '', lo: call ? call.lo : null, hi: call ? call.hi : null,
          cap: cap ? SB.text.label('ui.c.cap', { n: cap }) : '', away: model.ended && model.turnedAway > 0 ? L('turnedAway', { n: model.turnedAway }) : '', aria: aria.join('. ') + '.' }, sx));
        put(region.cash, P.thing({ kind: 'tin', art: { fill: Math.min(1, (model.heads || 0) / Math.max(10, cap || 40)), empty: sx, seed: sx ? 'out' : 'in', size: 0.86 }, name: 'tin', cls: 'nt-cash',
          label: L('cashBox') + ': ' + sayCash, onClick: function () { say(sayCash); } }, sx));
        put(region.cash, P.chip(null, cash === '?' ? L('cashPending') : cash, 'cashChip'));
        if (c.gross !== null) { countChip(region.cash, c.gross, lastCash, function (n) { return money(n) + (num(c.hat) && c.hat > 0 ? ' +' + money(c.hat) : ''); }); lastCash = c.gross; }
        put(region.drink, P.thing({ kind: 'rings', art: { n: Math.min(5, 1 + model.sets.length), seed: showId }, name: 'rings' }, sx));
        put(region.drink, P.thing({ kind: 'can', art: { empty: !!model.ended, cup: look.drink === 'coffee' }, name: 'can', cls: 'nt-drink', label: L(look.drink), onClick: function () { say(drinkSay); } }, sx));
        put(region.drink, P.card(L(look.drink), rulesFor(look.seed), sx));
      }
      function paintStamp() {
        var sx = settling(), key = sx ? 's' : 'n';
        if (!region.stamp || region.stamp.getAttribute('data-mode') === key) return;
        region.stamp.setAttribute('data-mode', key);
        SB.UI.clear(region.stamp);
        put(region.stamp, NS().parts.thing({ kind: 'stamp', art: { size: sx ? 0.62 : 1 }, name: 'stamp', cls: 'nt-stampset', label: L('stamp') + ', ' + L('marker'),
          onClick: function () { say(look.allAges ? L('stampSay') : L('stampSay21')); } }, sx));
        put(region.stamp, NS().parts.thing({ kind: 'marker', art: { size: sx ? 0.7 : 1 }, name: 'marker' }, sx));
      }
      function paintPosts() {
        var host = region.posts, items = [];
        if (!host) return;
        SB.UI.clear(host);
        model.posts.slice(-2).forEach(function (t) { items.push({ t: t, kind: 'post' }); });
        model.incidents.slice(-2).forEach(function (x) { items.push({ t: (num(x.at) ? clock(x.at) + ' ' : '') + x.text + (num(x.q) && x.q !== 0 ? ' (' + costText({ k: 'Q', v: x.q }) + ')' : ''), kind: 'inc' }); });
        items.forEach(function (it, n) { host.appendChild(NS().parts.scrap(it.t, it.kind, n)); });
      }
      /* the cash counted out on the table, a pile for each line of the envelope */
      function paintPiles() {
        var host = region.piles, lines = [];
        if (!host) return;
        SB.UI.clear(host);
        if (phase === 'settled' && curShow() && curShow().result && !queue.length) return;      // paid out: the piles are gone
        if (phase === 'settled' || model.lines.length) lines = model.lines;
        else if (stop && stop.kind === 'SETTLE' && savedView) lines = savedView.lines || [];
        put(host, NS().parts.piles(lines.filter(function (l) { return num(l.amount) && l.amount !== 0; }).map(function (l) {
          var p = NS().pileOf(l.amount); return { who: l.label || lower(l.k), amount: money(Math.abs(l.amount)), n: p.n, bill: p.bill };
        })));
      }
      function paintNow() {
        var host = region.now, cur = model.current, line;
        if (!host) return;
        SB.UI.clear(host);
        if (said) line = said;
        else if (model.bandLine && model.phase === 'change' && !model.ended) line = model.bandLine;     // the set that just ended: one true line about the band (B4)
        else if (!model.started) line = L('nowWait');
        else if (model.ended) line = L('nowOver');
        else if (model.phase === 'set' && cur) line = L('nowSet', { band: cur.name, present: num(cur.present) ? cur.present : model.heads });
        else {
          /* only promise a note on the table when the night really has a stop queued */
          var shNow = curShow(), pending = shNow && shNow.night && shNow.night.stops && num(shNow.night.idx) && shNow.night.idx < shNow.night.stops.length;
          line = L(pending ? 'nowDoors' : 'nowDoorsPlain', { heads: model.heads });
        }
        host.appendChild(h('p', { class: 'cb-typed nt-now-line nc-now nc-piece', style: NS().layout.at(34, 768, -0.8) }, [line, !said && !(model.bandLine && model.phase === 'change' && !model.ended) && model.ticker.length ? h('span', { class: 'nt-now-tick', text: ' · ' + model.ticker[model.ticker.length - 1].text }) : null]));
      }
      /* ---------- the call at the doors (Q7): from the doors until the first set ends, free, one press ---------- */
      function callOpen() {
        var sh = curShow(), first = model.sets[0], w = null;
        if (phase !== 'night' || !model.started || model.ended || settling() || !sh || sh.status !== 'CONFIRMED') return false;
        if (!callW) { try { callW = SB.Night.callWindow(S(), showId); } catch (e) { callW = null; } }
        w = callW;
        if (w && num(model.now) && model.now < w.from) return false;      // load-in: the doors are not open yet
        /* the night plays on fast: set 1 can be over in seconds. The call stays offered until it is pressed or set 1 is over, and set 1
         * being over does not take it away until it has been on the table, with nothing on top of it, for CALL_HOLD_MS */
        return !(first && num(first.end)) || callHoldLeft() > 0;
      }
      function callHoldLeft() { return callSeenAt === null ? CALL_HOLD_MS : CALL_HOLD_MS - ((callHidAt !== null ? callHidAt : Date.now()) - callSeenAt); }
      /* round 4 (G17): while a decision's note has the table the call strip is put away (the note, z 14 in css/cu-night.css, lay
       * over the strip's buttons, z 10 in css/flow-night.css: they looked live from under its edge and were not), and the time it
       * is away does not run off its hold. It comes back when the note is torn. */
      function callHide(on) {
        if (!!on === callAway) return;
        callAway = !!on; callKey = '';
        if (on) { if (callHidAt === null && callSeenAt !== null) callHidAt = Date.now(); }
        else {
          if (callHidAt !== null) { callSeenAt += Date.now() - callHidAt; callHidAt = null; }
          if (callTimer) { try { clearTimeout(callTimer); } catch (e) { /* none */ } callTimer = null; }
        }
        paintCall();
      }
      function calledNow() { var sh = curShow(), pc = sh && sh.night && sh.night.playerCall; return pc && typeof pc === 'object' ? pc.k : (typeof pc === 'string' ? pc : null); }
      function callWord(k) { return L({ LIGHT: 'callLight', ABOUT: 'callAbout', PACKED: 'callPacked' }[k] || 'callAbout'); }
      function makeCall(k) {
        /* a call held open past the end of set 1 on the screen is the call of the minute the doors were open: the night is figured ahead */
        var at = num(model.now) ? (callW && num(callW.until) ? Math.min(model.now, callW.until) : model.now) : undefined;
        var r = SB.UI.act(function (s) { return SB.Night.callIt(s, showId, k, at); });
        callKey = '';
        if (r && r.ok === false) { paintCall(); return; }      // the window had closed: the toast says so, the strip goes
        paintCall();
      }
      function paintCall() {
        var host = region.callbar, call = model.call || (fcard && fcard.call ? fcard.call : null), done = calledNow(), open = callOpen(), key = (callAway ? 'a' : (open ? 'o' : 'c')) + ':' + (done || '') + ':' + (call ? call.lo + '-' + call.hi : '');
        if (!host) return;
        /* the hold starts when the strip is on the table with no decision note over it; when it runs out the strip goes (or stays, called) */
        if (open && !done && callSeenAt === null && !(stop && stop.kind === 'DECISION')) callSeenAt = Date.now();
        if (open && !done && callSeenAt !== null && callHidAt === null && !callTimer && model.sets[0] && num(model.sets[0].end) && callHoldLeft() > 0) {
          callTimer = setTimeout(function () { callTimer = null; callKey = ''; if (alive) paintCall(); }, Math.max(50, callHoldLeft() + 20));
        }
        if (key === callKey) return;
        callKey = key;
        SB.UI.clear(host);
        if (callAway) return;      // a decision's note has the table
        if (!open && !done) return;
        if (!model.started || model.ended || settling()) return;
        host.appendChild(h('section', { class: 'nt-call cb-piece cb-stock-white', role: 'group', data: { tut: 'night-call' }, aria: { label: L('callHead') } }, [
          h('p', { class: 'nt-call-k', text: L('callHead') }),
          call ? h('p', { class: 'cb-typed nt-call-guess', text: L('guessIs', { lo: call.lo, hi: call.hi }) }) : null,
          done ? h('p', { class: 'cb-typed nt-call-done', role: 'status', aria: { live: 'polite' }, text: L('calledIt', { word: callWord(done).toLowerCase() }) })
               : h('div', { class: 'nt-call-btns' }, ['LIGHT', 'ABOUT', 'PACKED'].map(function (k) {
                   return h('button', { type: 'button', class: 'nt-callbtn pz-hl', data: { fk: 'call-' + lower(k), call: k }, on: { click: function () { makeCall(k); } },
                                        aria: { label: L('calledIt', { word: callWord(k).toLowerCase() }) }, text: callWord(k).toUpperCase() });
                 })),
          done ? null : h('p', { class: 'cb-typed nt-call-hint', text: L('callHint') })
        ]));
      }
      function paint(r) {
        if (r && r.t === 'POST') { paintPosts(); return; }
        if (r && r.t === 'TICK') { paintSetList(); paintNow(); paintCall(); return; }
        if (r && r.between) { paintCrowd(); paintDoor(); paintWatch(); paintNow(); paintCall(); return; }   // someone else through the door: the clicker clicks
        if (r && (r.t === 'SETTLE_LINE' || r.t === 'SETTLE_DONE')) { stopKey = ''; paintStop(true); paintDoor(); paintPiles(); paintCall(); return; }
        said = '';
        paintCrowd(); paintSetList(); paintDoor(); paintStamp(); paintPosts(); paintPiles(); paintNow(); paintCall();
      }

      function paintButtons() {
        var host = region.actions, sh = curShow(), dec = stop && stop.kind === 'DECISION';
        if (!host) return;
        SB.UI.clear(host);
        /* while the night plays out toward a note, skipping only fast-forwards the playing; the note itself is always yours to answer */
        var ahead = !!(dec && queue.length), lab = ahead ? L('skipAhead') : L('skip');
        if (phase === 'night' && sh && sh.night && (!dec || ahead) && !model.ended)
          host.appendChild(h('button', { type: 'button', class: 'nc-piece nc-btn pz-hl', style: NS().layout.at(1100, 762, -2), aria: { label: lab }, data: { fk: 'skip' }, on: { click: ahead ? flush : skip } }, [h('span', { text: lab })]));
        /* the doors button is gone and nothing has the keyboard: it goes to skip, not the page (keyboard play, 0.9) */
        if (document.activeElement === document.body || !document.activeElement) { var sk = host.querySelector('button'); if (sk) try { sk.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
      }

      /* ---------- the note slid onto the surface, the envelope, how it went ---------- */
      /* a tear-off tab: a perforated slip; the words of the choice, then what it costs */
      function tab(o, i, onPick) {
        var dis = o.enabled === false, costs = (o.costs || []).map(costText);
        return h('button', { type: 'button', class: 'nt-tab pz-hl', disabled: dis, data: { fk: 'opt-' + i, option: o.id || null },
                             aria: { label: (i + 1) + '. ' + (o.label || '') + (costs.length ? '. ' + costs.join(', ') : '') + (dis && o.why ? '. ' + L('cannot') + ' ' + o.why : '') },
                             on: { click: function () { if (!dis) onPick(o); } } }, [
          h('span', { class: 'nt-tab-n', aria: { hidden: 'true' }, text: String(i + 1) }),
          h('span', { class: 'nt-tab-label', text: o.label || '' }),
          costs.length ? h('span', { class: 'nt-tab-costs' }, costs.map(function (c) { return h('span', { class: 'nt-cost', text: c }); })) : null,
          o.likely ? h('span', { class: 'nt-tab-likely', text: o.likely }) : null,
          dis && o.why ? h('span', { class: 'nt-tab-why', text: L('cannot') + ' ' + o.why }) : null
        ]);
      }
      function tabRow(opts, onPick, label, tut) {
        return h('div', { class: 'nt-tabs', role: 'group', aria: { label: label || L('tear') }, data: { tut: tut || null, 'tut-ref': tut ? showId || null : null },
          on: { keydown: function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length && opts[n - 1].enabled !== false) { e.preventDefault(); onPick(opts[n - 1]); } } } },
          opts.map(function (o, i) { return tab(o, i, onPick); }));
      }
      function noteFor(dec) {
        var bang = D().art(D().bang(4, 52, 52), 88, 70);
        var el2 = h('section', { class: 'nt-note cb-piece cb-stock-white', role: 'group', tabindex: '-1', aria: { live: 'assertive', label: (dec.title || '') + ' ' + L('needsYou') } }, [
          h('div', { class: 'nt-note-head' }, [bang, h('h2', { class: 'nt-note-title', text: dec.title || '' })]),
          dec.body ? h('p', { class: 'cb-typed nt-note-body', text: dec.body }) : null,
          tabRow((dec.options || []).slice(0, 4), function (o) { choose(o.id, dec.id); }, dec.title)
        ]);
        /* the walkthrough's arrow comes at the first answer from the left: from above it lay on the note's words (js/ui/story.js position) */
        var tab0 = el2.querySelector ? el2.querySelector('.nt-tab') : null;
        if (tab0 && tab0.setAttribute) tab0.setAttribute('data-tape', 'left');
        if (F()) F().move(el2, 'stamp', { cue: 'stamp', cueAt: 83, cueOpts: { gain: -5 } });
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { try { var b = el2.querySelector('.nt-tab:not([disabled])'); if (b) b.focus(); } catch (e) { /* fine */ } });
        return el2;
      }
      /* a shortfall answer's outcome, like the keep row's: who gets what, and what you pay */
      function shortT(o) {
        var p = o.preview, t = [];
        if (!p) return null;
        if ((o.k === 'ASK_LESS' || o.k === 'SHORT_SILENT') && num(p.touring)) t.push(L('bandGets', { n: money(p.touring) }));
        if (o.k === 'LOCALS_GIVE') t.push(L('localsGet', { n: money(p.locals) }));
        if (o.k === 'OFF_RENT') t.push(L('roomGets', { n: money(p.room) }));
        if (o.k === 'HAT') t.push(L('hatBrings', { n: money(p.hat) }));
        if (o.k === 'POCKET' || p.pocket > 0) t.push(L('youPay', { n: money(p.pocket) }));
        if (p.unpaid > 0) t.push(L('leftUnpaid', { n: money(p.unpaid) }));
        return t.join(', ') || null;
      }
      /* one coaching line from the night's real numbers, when a full room lost money or barely made any: what would have changed it.
       * It never says to ask a band to take less. */
      function dowOf(sh) { try { return sh ? SB.time.fmt(sh.day, 'dow') : 'night'; } catch (e) { return 'night'; } }
      function parWords(par) { return L('parLine', { par: par, dow: dowOf(curShow()) }); }
      function coachLine(v) {
        var sh = curShow(), sound = 0, gross, share, fixT = '', s2, k, fa, base, price;
        if (!v || !v.door || !sh || !num(v.door.gross) || v.door.gross <= 0 || !num(v.net) || v.net > 10) return '';
        (v.lines || []).forEach(function (l) { if (l.k === 'SOUND' && num(l.amount)) sound += l.amount; });
        gross = v.door.gross;
        if (sound <= 0 || sound / gross < 0.25) return '';
        share = sound / gross >= 0.45 ? L('shareHalf') : (sound / gross >= 0.3 ? L('shareThird') : L('shareQuarter'));
        if (v.turnedAway > 0 && sh.door && !sh.door.donation && num(sh.door.price) && SB.Night && SB.Night.figureAt) {
          try {
            s2 = {}; for (k in sh) if (Object.prototype.hasOwnProperty.call(sh, k)) s2[k] = sh[k];
            s2.door = {}; for (k in sh.door) if (Object.prototype.hasOwnProperty.call(sh.door, k)) s2.door[k] = sh.door[k];
            price = Math.round(sh.door.price) + 3; s2.door.price = price;
            fa = SB.Night.figureAt(S(), s2, v.door.paid); base = SB.Night.figureAt(S(), sh, v.door.paid);
            if (fa && base && fa.net > base.net) fixT = L('coachDoor', { price: money(price), net: netWord(fa.net) });
          } catch (e) { fixT = ''; }
        }
        if (!fixT) fixT = L('coachFriend', { net: netWord(v.net + sound) });
        return L('coachSound', { cost: money(sound), share: share, fix: fixT });
      }
      /* ---------- both counts and the one receipt (F9, F8) ---------- */
      /* what the night's money came to, in words: the same three as the ratings and the week close */
      function madeWords(n) { return n > 0 ? L('rcMade', { n: money(n) }) : (n < 0 ? L('rcLost', { n: money(-n) }) : L('rcEven')); }
      function receiptNow() { try { return SB.Night.receipt(S(), showId); } catch (e) { return null; } }
      /* the receipt as five lines: the door took, paid out, your share, spent before the night, and (withBold) the bold one.
       * set(share) moves the last three while the player changes who is paid more on the sheet. */
      function receiptBlock(rc, withBold, promised) {
        var vals = {}, boldEl = null, whyEl = null, kids;
        kids = [['rcDoor', 'door'], ['rcPaidOut', 'paidOut'], ['rcShare', 'share'], ['rcSpent', 'spentBefore']].map(function (x) {
          var v = h('strong', { class: 'nt-fig fn-rc-v', text: money(rc[x[1]]) });
          vals[x[1]] = v;
          return h('p', { class: 'fn-rc-row' + (x[1] === 'door' ? ' fn-door-total' : '') }, [h('span', { class: 'cb-typed fn-rc-k', text: L(x[0]) }), v]);
        });
        if (withBold) {
          boldEl = h('p', { class: 'cb-typed fn-rc-made' + (rc.made < 0 ? ' is-lost' : ''), text: madeWords(Math.round(rc.made)) }); kids.push(boldEl);
          /* round 4 (G13, G7): under the bold line, where a loss went or how "you keep" becomes "you made" */
          whyEl = h('p', { class: 'cb-typed fn-rc-why', aria: { live: 'polite' }, text: whyLine(rc, rc.share, rc.went, promised) }); kids.push(whyEl);
        }
        return { el: h('div', { class: 'fn-rc', role: 'group', aria: { label: L('receipt') }, data: { tut: 'settle-receipt' } }, kids),
          set: function (share, went) {
            var made = Math.round(share - rc.spentBefore);
            vals.paidOut.textContent = money(Math.max(0, rc.door - share)); vals.share.textContent = money(share);
            if (boldEl) { boldEl.textContent = madeWords(made); boldEl.setAttribute('class', 'cb-typed fn-rc-made' + (made < 0 ? ' is-lost' : '')); }
            if (whyEl) whyEl.textContent = whyLine(rc, share, went || rc.went, promised);
          } };
      }
      /* a part of receipt.went is "as promised" when it is a band's row of the sheet paid exactly its agreed money */
      function promisedBy(v) {
        return function (w) {
          var ok = false;
          ((v && v.rows) || []).forEach(function (r) { if (r.who === w.who && r.name === w.label && num(r.agreed) && r.agreed > 0 && r.agreed === w.amount) ok = true; });
          return ok;
        };
      }
      /* round 4 (Q4, G8): the top of the settle. ONE line in big type, the count the money is worked from ("44 paid × $7 = $308 in
       * the box"); directly under it the door's other lines as before (what slipped past, gas money given at the door, anything
       * taken), ending in "The door took" when there are any (the receipt under the note begins with the same figure); then ONE
       * small note with every other count in a sentence, ending on the loose-door line. No other head count is on the settle.
       * v: the settle view (null for a played show opened again); rc: the receipt; bigTotal: no receipt, so the door's total is
       * printed here in the big figure. -> the nodes, in order. */
      function doorTop(v, rc, bigTotal) {
        var sh = curShow(), res = sh && sh.result ? sh.result : null, d = v && v.door ? v.door : null, hd = headsFor(rc, v), ck = res && res.clicker ? res.clicker : (v && v.clicker ? v.clicker : null);
        var kids = [], out = [], line, sale, cut, note, adj = 0, total;
        if (!hd) return out;
        line = paidLine(hd, { slipped: d ? num(d.slipped) && d.slipped > 0 : !!(res && res.door && num(res.door.leak) && res.door.leak > 0),
                              gross: d && num(d.gross) ? d.gross : (res && res.door && num(res.door.gross) ? res.door.gross : (rc ? rc.door : 0)) });
        if (line) {
          /* the sum is the figure; the words after it ("in the box") sit beside it in small type */
          sale = num(hd.sale) && !hd.donation ? money(hd.sale) : ''; cut = sale ? line.lastIndexOf(sale) : -1; cut = cut >= 0 ? cut + sale.length : line.length;
          kids.push(h('p', { class: 'fn-paid' }, [h('strong', { class: 'nt-fig fn-paid-n', text: line.slice(0, cut) }), line.length > cut ? h('span', { class: 'cb-typed fn-paid-k', text: line.slice(cut) }) : null]));
        }
        if (d) {
          if (num(d.slipped) && d.slipped > 0) { adj++; kids.push(h('p', { class: 'cb-typed nt-env-door fn-door-adj', text: L('doorSlipped', { n: money(d.slipped) }) })); }
          if (num(d.hat) && d.hat > 0 && !d.donation) { adj++; kids.push(h('p', { class: 'cb-typed nt-env-door fn-door-adj', text: L('doorHat', { n: money(d.hat) }) })); }
          if (num(d.theft) && d.theft > 0) { adj++; kids.push(h('p', { class: 'cb-typed nt-env-door fn-door-adj', text: L('doorTheft', { n: money(d.theft) }) })); }
          total = num(d.total) ? d.total : (num(d.gross) ? d.gross : 0);
          if (bigTotal) kids.push(h('p', { class: 'fn-door-total' }, [h('span', { class: 'cb-typed fn-door-k', text: L('doorTook') + ' ' }), h('strong', { class: 'nt-fig fn-door-n', text: money(total) })]));
          else if (adj) kids.push(h('p', { class: 'fn-door-took' }, [h('span', { class: 'cb-typed fn-door-k', text: L('doorTook') + ' ' }), h('strong', { class: 'nt-fig', text: money(total) })]));
        }
        if (kids.length) out.push(h('div', { class: 'fn-doorsum', data: { tut: 'settle-door' } }, kids));
        note = countsNote(hd, !!(ck && ck.mine));
        if (note) out.push(h('div', { class: 'fn-counts', data: { tut: 'settle-counts' } }, [h('p', { class: 'cb-typed fn-counts-note', text: note })]));
        return out;
      }
      /* the settle begins: the player's own count goes to the night. The "doors run loose" line is part of the counts note every
       * time since round 4; that it has been seen is still written (state.story.seenLooseDoor), as before */
      function beginSettle() {
        var seen;
        if (settleSent) return;
        settleSent = true;
        seen = !!(S() && S().story && S().story.seenLooseDoor);
        looseNow = !seen;
        if (!mine.pressed && seen) return;
        SB.UI.act(function (st) {
          if (mine.pressed) SB.Night.setClicker(st, showId, mine.n, mine.taps);
          if (!seen) { if (!st.story) st.story = {}; st.story.seenLooseDoor = true; }
          return { ok: true };
        });
      }
      /* what a band said as it was paid, in quotes, asked for once for each band (the function arrives with wave 3) */
      function bandSaid(l) {
        var t;
        if (!l || !l.toId || !SB.Bands || typeof SB.Bands.settleLine !== 'function' || !(S() && S().bands && S().bands[l.toId])) return '';       // only a band's row
        if (bandSay[l.toId] === undefined) {
          try { t = SB.Bands.settleLine(S(), showId, l.toId, { paid: l.paid, agreed: l.owed }); } catch (e) { t = null; }
          bandSay[l.toId] = t && typeof t === 'object' ? String(t.text || '') : (typeof t === 'string' ? t : '');
        }
        return bandSay[l.toId];
      }
      function netWord(n) { return n > 0 ? L('endUp', { n: money(n) }) : (n < 0 ? L('endDown', { n: money(Math.abs(n)) }) : L('endEven')); }
      function envelope(v, lines, done) {
        var kids = [], split, opts, shN = curShow(), hero, heroN, heroV, key, from, heroEl = null;
        var netFmt = madeWords, rc = receiptNow(), promised = promisedBy(v), rcb = rc ? receiptBlock(rc, !done, promised) : null, firstOf = {}, whyT;
        var netV = done && shN ? (rc ? Math.round(rc.made) : (shN.result && num(shN.result.playerNet) ? shN.result.playerNet : (shN.night && shN.night.settled ? shN.night.settled.playerNet : null))) : null;
        kids.push(h('div', { class: 'nt-env-flap', aria: { hidden: 'true' } }));
        kids.push(D().word(L('envelope'), 26, { cls: 'nt-env-h' }));
        doorTop(v, rc, !rc).forEach(function (n) { kids.push(n); });
        if (rcb && !done) kids.push(rcb.el);
        /* the hero: the night's money, stamped on and counted up; once it is paid out, what you keep */
        key = num(netV) ? 'net' : 'gross';
        heroV = key === 'net' ? netV : (v && v.door && num(v.door.gross) && !rcb ? (num(v.door.total) ? v.door.total : v.door.gross) : null);
        if (heroV !== null) {
          /* one big line: what the night came to for you in words, after the receipt (the door first, before you choose) */
          heroN = h('strong', { class: 'nt-fig nt-hero-n', text: key === 'net' ? netFmt(heroV) : money(heroV) });
          hero = h('p', { class: 'nt-hero nt-hero--' + key, data: { n: String(heroV) } }, [key === 'net' ? null : h('span', { class: 'cb-typed nt-hero-k', text: L('doorTook') + ' ' }), heroN]);
          heroEl = hero;
          from = heroKey === key ? heroLast[key] : 0;
          if (F()) {
            if (heroKey !== key) F().move(hero, 'stamp', { cue: 'stamp', cueAt: 83, cueOpts: { gain: -5 } });
            F().countUp(heroN, heroV, { from: from, delay: heroKey !== key ? 83 : 0, fmt: function (n) { return key === 'net' ? netFmt(Math.round(n)) : money(n); } });
          }
          heroKey = key; heroLast[key] = heroV;
        }
        /* a band with two lines (its promise, then its share) says its piece once, on the first */
        lines.forEach(function (l, i) { if (l.toId && firstOf[l.toId] === undefined) firstOf[l.toId] = i; });
        var stampN = 0;      // round 4 bigger moves (B3): once the night is paid out, each line is stamped PAID in the order the money went out
        kids.push(h('ol', { class: 'nt-env-lines' }, lines.map(function (l, i) {
          var fresh = i >= seenLines, stampIt = done && l.k !== 'YOU' && l.k !== 'DEPOSIT';
          var shortL = num(l.owed) && num(l.paid) && l.paid < l.owed, said = done && firstOf[l.toId] === i ? bandSaid(l) : '';     // paid less than agreed: say both
          return h('li', { class: 'nt-env-line' + (l.k === 'YOU' ? ' is-you' : '') + (shortL ? ' is-short' : '') + (fresh ? ' mv-slap' : ''), style: { '--i': String(Math.max(0, i - seenLines)) }, data: { tut: ({ ROOM: 'settle-pay-room', SOUND: 'settle-pay-sound', SHARE: 'settle-pay-touring', LOCAL: 'settle-pay-local' })[l.k] || null, 'tut-ref': showId || null } }, [
            h('span', { class: 'cb-typed nt-env-label' }, [l.label || '', shortL ? h('span', { class: 'nt-env-owed', text: L('owedPaid', { owed: money(l.owed), paid: money(l.paid) }) }) : null]),
            h('span', { class: 'nt-fig', text: num(l.amount) ? (l.k === 'DEPOSIT' ? '+' : '') + money(l.amount) : '' }),
            stampIt ? h('span', { class: 'nt-env-paid mv-stamp', style: { '--i': String(stampN++) }, aria: { hidden: 'true' }, text: L('paidStamp') }) : null,
            said ? h('span', { class: 'cb-typed nt-env-say', text: '\u201c' + said + '\u201d' }) : null
          ]);
        })));
        seenLines = lines.length;
        if (rcb && done) kids.push(rcb.el);
        if (heroEl) kids.push(heroEl);
        /* paid out: under the big "You made / You lost", where a loss went, or how "you keep" becomes "you made" */
        whyT = done && rc ? whyLine(rc, rc.share, rc.went, promised) : '';
        if (whyT) kids.push(h('p', { class: 'cb-typed fn-rc-why', text: whyT }));
        if (v && num(v.turnedAway) && v.turnedAway > 0) kids.push(h('p', { class: 'cb-typed nt-env-door nt-env-away', text: L('awayNote', { n: v.turnedAway }) }));
        var coach = coachLine(v);
        if (coach) kids.push(h('p', { class: 'cb-typed nt-env-coach', text: coach }));
        if (v && !done) {
          if (num(v.gap) && v.gap > 0) {
            var gapT = L('short', { gap: money(v.gap) }).toUpperCase(), gapW = K().markerWidth(gapT, 22) + 24;
            kids.push(h('p', { class: 'nt-env-gap' }, [D().art(D().swipe(0, 22, gapW - 10, 22) + K().marker(gapT, 6, 32, 22, { seed: 'gap' }), gapW, 44)]));
            opts = (v.shortfall || []).map(function (o) { return { id: o.k, label: o.label || lower(o.k), costs: o.costs || [], enabled: o.enabled, why: o.why, likely: o.enabled ? shortT(o) : null }; });
            kids.push(tabRow(opts, function (o) { settle({ shortfall: o.id }); }, L('short', { gap: money(v.gap) }), 'settle-done'));
          } else {
            split = v.split || {};
            opts = [];
            /* what you don't keep goes to the local bands: say so, or the three choices read like three prices */
            var who = L(split.to === 'touring' ? 'whoTouring' : 'whoLocals'), fixedS = !!split.fixed, seenKeep = {};
            var keepT = function (n, trust) {
              var t = num(v.left) && v.left - n > 0 ? L('youKeepRest', { n: money(n), rest: money(v.left - n), who: who.charAt(0).toUpperCase() + who.slice(1) }) : L('youKeep', { n: money(n) });
              return t + '.' + (trust && !fixedS ? ' ' + L(trust) : '');
            };
            var addKeep = function (id, key, n, trust) { if (seenKeep[n]) return; seenKeep[n] = 1; opts.push({ id: id, label: L(key, { who: who }), costs: [], likely: keepT(n, trust), keep: n }); };
            if (split.custom && num(split.custom[2])) addKeep('custom', 'keepCustom', split.custom[2], 'trustUsual');
            /* never a smaller share than usual (real scene: never ask a band to take less, fix list D5): the middle choice pays them more */
            if (split.custom && num(split.custom[2]) && split.custom[2] > 1) addKeep('more', 'keepMore', Math.floor(split.custom[2] / 2), 'trustMore');
            addKeep('none', 'keepNone', 0, 'trustNone');
            kids.push(tabRow(opts, function (o) { settle({ shortfall: null, keep: o.keep }); }, L('envelope'), 'settle-done'));
          }
        }
        return h('section', { class: 'nt-env nt-envelope pz-paper' + (done ? ' is-done' : ''), role: 'group', aria: { label: L('envelope') } }, kids);
      }

      /* ---------- the pay sheet (spec 15 section 9): the door at the top, one row for each person the money goes to, in the order it goes out ---------- */
      function rowName(r) {
        var key = { ROOM: 'rowRoom', SOUND: 'rowSound', SECURITY: 'rowSecurity', TOURING: 'rowTouring', LOCAL: 'rowLocal', YOU: 'rowYou' }[r.who] || 'rowLocal';
        return r.who === 'YOU' ? L(key) : (r.name || L(key));
      }
      function rowWhy(v, r) {
        var lab = '', ks = r.who === 'ROOM' ? ['ROOM', 'HOST'] : (r.who === 'SOUND' ? ['SOUND'] : (r.who === 'SECURITY' ? ['SECURITY'] : (r.who === 'TOURING' ? ['GUARANTEE', 'SHARE'] : ['LOCAL', 'SHARE'])));
        (v.lines || []).forEach(function (l) { if (!lab && l.label && ks.indexOf(l.k) >= 0 && (r.bandId ? l.toId === r.bandId : true)) lab = l.label; });
        return lab ? L('asAgreedWhy', { why: lab.charAt(0).toLowerCase() + lab.slice(1) }) : L('asAgreed');
      }
      function paySheet(v) {
        var rows = v.rows, step = num(v.step) && v.step > 0 ? v.step : 5, gap = num(v.gap) && v.gap > 0, pays = {}, ctl = [], youRow = null, youEl = null, status, payBtn, kids = [], list, opts, first = true;
        var rc = receiptNow(), rcb = rc ? receiptBlock(rc, true, promisedBy(v)) : null, shS = curShow(), deal = view && view.deal ? view.deal : (shS ? shS.deal : null);
        function slotOf(bandId) { var q = null; ((shS && shS.bill && shS.bill.slots) || []).forEach(function (x) { if (x.bandId === bandId) q = x; }); return q; }
        /* what went where as the sheet stands: the receipt's list with what the player has added to a band since */
        function wentNow() { return rc ? wentWith(rc.went, ctl.map(function (c) { return { who: c.row.who, label: c.row.name, d: pays[c.row.id] - c.row.pay }; })) : []; }
        rows.forEach(function (r) { if (r.who === 'YOU') youRow = r; });
        function used() { var u = 0; ctl.forEach(function (c) { u += pays[c.row.id] - c.row.pay; }); return u; }
        function youNow() { return Math.max(0, (youRow ? youRow.pay : 0) - used()); }
        function capFor(r) { return Math.min(r.max, pays[r.id] + youNow()); }
        function refresh() {
          ctl.forEach(function (c) {
            var r = c.row, up = num(r.upfront) ? r.upfront : 0, total = pays[r.id] + up, e = r.expects, t = '';
            c.out.textContent = L('stepOut', { n: money(pays[r.id]) });
            c.less.disabled = pays[r.id] <= r.min;
            c.more.disabled = pays[r.id] >= capFor(r);
            if (e && e.known && num(e.amount) && e.amount > 0) t = total <= 0 ? L('nothingTends') : (total + 0.5 < e.amount ? L('lessTends') : '');
            c.tends.textContent = t;
          });
          if (youEl) youEl.textContent = money(youNow());
          if (rcb && youRow) rcb.set(Math.max(0, rc.share + (youNow() - youRow.pay)), wentNow());
        }
        function move(c, dir) {
          var r = c.row, to = dir > 0 ? Math.min(pays[r.id] + step, capFor(r)) : Math.max(pays[r.id] - step, r.min);
          pays[r.id] = to; refresh();
        }
        kids.push(D().word(L('sheetName'), 26, { cls: 'nt-env-h' }));
        doorTop(v, rc, !rcb).forEach(function (n) { kids.push(n); });
        if (rcb) kids.push(rcb.el);
        /* round 4 bigger moves (B3): the box counted before anybody is paid. "The door is $105. You promised $200. $95 comes from you."
           when it falls short, "The box covers everybody you promised." when it does not. The figures are the settle's own: the door is the
           box's total, and what was promised is the door and the gap together (what is owed from the box tonight, the rows other than yours). */
        var doorT = v.door && num(v.door.total) ? v.door.total : (rc ? rc.door : 0), gapN = gap ? v.gap : 0;
        kids.push(h('p', { class: 'cb-typed nt-env-door fn-count' + (gap ? ' is-short' : ' is-covered'),
                           text: gap ? L('sheetGap', { door: money(Math.round(doorT)), promised: money(Math.round(doorT + gapN)), gap: money(Math.round(gapN)) }) : L('sheetCovered') }));
        kids.push(h('p', { class: 'cb-typed nt-env-door', text: L('sheetOrder') }));
        var rowN = 0;
        list = h('ol', { class: 'fn-rows' }, rows.map(function (r) {
          var isBand = r.who === 'LOCAL' || r.who === 'TOURING', canStep = !gap && isBand && r.max > r.min, up = num(r.upfront) ? r.upfront : 0, body = [], c = null, e = r.expects, amtEl, sumT;
          pays[r.id] = r.pay;
          body.push(h('span', { class: 'fn-row-who' }, [r.who === 'YOU' ? null : h('span', { class: 'nt-fig fn-row-n', aria: { hidden: 'true' }, text: L('rowNo', { n: ++rowN }) }), h('strong', { class: 'cb-typed fn-row-name', text: rowName(r) }), r.who === 'LOCAL' || r.who === 'TOURING' ? h('span', { class: 'fn-row-kind', text: r.who === 'TOURING' ? L('rowTouring') : L('rowLocal') }) : null]));
          if (r.who === 'YOU') {
            youEl = h('strong', { class: 'nt-fig fn-row-amt', text: money(r.pay) });
            return h('li', { class: 'fn-row is-you', data: { row: r.id } }, [body[0], h('span', { class: 'cb-typed fn-row-why', text: L('leftForYou') }), youEl]);
          }
          /* round 4 (G13): every band's row has a pay line, its sum from the settle's own figures, also at $0; money up front after it */
          if (isBand) {
            sumT = payLine(v, r, deal, slotOf(r.bandId), r.agreed > 0 ? rowWhy(v, r) : '');
            body.push(h('span', { class: 'cb-typed fn-row-why fn-row-sum', text: sumT + (up > 0 ? (sumT ? '. ' : '') + L('upfrontLine', { up: money(up), tonight: money(r.pay) }) : '') }));
          } else if (r.agreed > 0 || up > 0) body.push(h('span', { class: 'cb-typed fn-row-why', text: (r.agreed > 0 ? rowWhy(v, r) : '') + (up > 0 ? (r.agreed > 0 ? '. ' : '') + L('upfrontLine', { up: money(up), tonight: money(r.pay) }) : '') }));
          if (r.who === 'LOCAL') body.push(h('span', { class: 'cb-typed fn-row-expects' }, [e && e.known ? (e.words || '') : L('expectsLabel') + ' ' + L('expectsUnknown')]));
          if (canStep) {
            c = { row: r, less: h('button', { type: 'button', class: 'fn-step-btn pz-hl', aria: { label: L('stepLess', { name: rowName(r), n: money(step) }) }, text: '−' }),
                  more: h('button', { type: 'button', class: 'fn-step-btn pz-hl', aria: { label: L('stepMore', { name: rowName(r), n: money(step) }) }, text: '+' }),
                  out: h('span', { class: 'nt-fig fn-step-out', aria: { live: 'polite' } }), tends: h('p', { class: 'cb-typed fn-tends', aria: { live: 'polite' } }) };
            c.less.addEventListener('click', function () { move(c, -1); });
            c.more.addEventListener('click', function () { move(c, 1); });
            ctl.push(c);
            body.push(h('span', { class: 'fn-step', role: 'group', aria: { label: rowName(r) }, data: { tut: r.who === 'LOCAL' ? 'settle-step' : 'settle-step-touring', 'tut-ref': r.id } }, [c.less, c.out, c.more]));
            body.push(c.tends);
            return h('li', { class: 'fn-row has-step', data: { row: r.id } }, body);
          }
          amtEl = h('strong', { class: 'nt-fig fn-row-amt', text: r.agreed > 0 ? L('fixedAmt', { n: money(r.agreed + 0) }) : money(r.pay) });
          if (r.agreed > 0 && up > 0) amtEl.textContent = L('fixedAmt', { n: money(r.agreed + up) });
          body.push(amtEl);
          return h('li', { class: 'fn-row is-fixed', data: { row: r.id } }, body);
        }));
        kids.push(list);
        status = h('p', { class: 'cb-typed fn-status', role: 'status', aria: { live: 'polite' } });
        if (gap) {
          var gapT = L('short', { gap: money(v.gap) }).toUpperCase(), gapW = K().markerWidth(gapT, 22) + 24;
          kids.push(h('p', { class: 'nt-env-gap' }, [D().art(D().swipe(0, 22, gapW - 10, 22) + K().marker(gapT, 6, 32, 22, { seed: 'gap' }), gapW, 44)]));
          kids.push(h('p', { class: 'cb-typed nt-env-door', text: L('sheetShort') }));
          opts = (v.shortfall || []).map(function (o) { return { id: o.k, label: o.label || lower(o.k), costs: o.costs || [], enabled: o.enabled, why: o.why, likely: o.enabled ? shortT(o) : null }; });
          kids.push(tabRow(opts, function (o) { var r = settle({ short: o.id }); if (r && r.ok === false) status.textContent = r.why || r.text || L('payFailed'); }, L('short', { gap: money(v.gap) }), 'settle-done'));
        } else {
          payBtn = h('button', { type: 'button', class: 'fn-pay pz-hl', data: { tut: 'settle-pay', fk: 'pay' }, text: L('payAll').toUpperCase(),
            on: { click: function () {
              var map = {}, r;
              ctl.forEach(function (c) { map[c.row.id] = pays[c.row.id]; });
              r = settle({ pay: map });
              if (r && r.ok === false) status.textContent = r.why || r.text || L('payFailed');
            } } });
          kids.push(payBtn);
        }
        kids.push(status);
        refresh();
        /* the keyboard lands on the sheet, not on PAY EVERYBODY: a key still held from the night must not pay everyone
           before the sheet (and its tour) has been read; Tab goes on to the steppers and the button */
        var sheet = h('section', { class: 'nt-env fn-sheet nt-envelope pz-paper', role: 'group', tabindex: '-1', data: { tut: 'settle-sheet', 'tut-ref': showId || null }, aria: { label: L('sheetName') } }, kids);
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { try { sheet.focus({ preventScroll: true }); } catch (e) { /* fine */ } });
        return sheet;
      }

      function result(sh) {
        var r = sh.result, kids = [], stamps;
        if (!r) return null;
        kids.push(D().word(L('result'), 26));
        if (r.verdictLine) kids.push(h('p', { class: 'cb-typed nt-verdict', text: r.verdictLine }));
        kids.push(h('p', { class: 'cb-typed nt-heads' }, [h('strong', { class: 'nt-fig', text: String(r.heads) }), ' ' + L('heads'),
          r.call ? ' · ' + L('callLine', { lo: r.call.lo, hi: r.call.hi }) : '', r.par ? ' · ' + L('parLine', { par: r.par.heads, dow: dowOf(sh) }) : '',
          r.vsPar ? ' · ' + word('vsPar.' + r.vsPar, lower(r.vsPar)) : '']));
        if (Array.isArray(r.byGen)) kids.push(h('p', { class: 'nt-gens' }, r.byGen.map(function (n, g) { return h('span', { class: 'nt-gen' }, [SB.UI.C.GenGlyph({ gen: g, size: 13 }), ' ' + Math.round(n || 0)]); })));
        stamps = (r.memory && r.memory.stamps) || [];
        if (stamps.length) kids.push(h('div', { class: 'nt-stamps' }, stamps.map(function (k2) { var t = word('stamp.' + k2, String(k2).replace(/_/g, ' ')); return h('span', { role: 'img', aria: { label: t } }, D().art(D().stamp(t, 4, 4, 16, { rot: -4 }), D().stampW(t, 16) + 12, 44)); })));
        if (r.ledger && r.ledger.length) kids.push(h('ul', { class: 'nt-chits', aria: { label: word('feedback.ledger.TOTAL', 'why') } }, r.ledger.map(function (x) {
          var t = (x.col === 'PAR' || x.col === 'TOTAL' ? '' : (x.d > 0 ? '+' : (x.d < 0 ? '−' : ''))) + (num(x.d) ? Math.abs(Math.round(x.d)) : '?');
          return h('li', { class: 'nt-chit nt-chit--' + lower(x.col) }, [h('strong', { class: 'nt-fig', text: t }), ' ', h('span', { class: 'cb-typed', text: x.label || word('feedback.ledger.' + x.col, lower(x.col)) })]);
        })));
        (r.luck || []).forEach(function (l) { kids.push(h('p', { class: 'cb-typed nt-scrapline', text: l.text || '' })); });
        if (r.comments && r.comments.length) kids.push(h('div', { class: 'nt-comments' }, r.comments.map(function (c) {
          return h('blockquote', { class: 'nt-comment cb-piece cb-stock-white' }, [h('p', { class: 'cb-typed', text: c.text || '' }), h('footer', { class: 'cb-typed nt-by', text: '— ' + (c.byName || '') }),
            c.noteKey ? D().act(word('notebook.cause.' + c.cause + '.title', lower(c.cause || 'note')), word('notebook.cause.' + c.cause + '.title', lower(c.cause || 'note')), 'cm-' + c.noteKey, function () { SB.UI.go('notebook', { key: c.noteKey }); }, { size: 10 }) : null]);
        })));
        (r.learned || []).forEach(function (l) { kids.push(h('p', { class: 'cb-typed nt-scrapline nt-learned', text: l.text || l.label || '' })); });
        kids.push(h('p', { class: 'nt-you' }, [h('span', { class: 'cb-typed', text: SB.text.label('settle.NET') + ': ' }), h('strong', { class: 'nt-fig', text: (r.playerNet > 0 ? '+' : '') + money(r.playerNet) })]));
        var wt = r.word && num(r.word.to) ? SB.Territory.tier(r.word.to) : null, wf = r.word && num(r.word.from) ? SB.Territory.tier(r.word.from) : null;
        if (r.name || (wt && wf !== wt)) kids.push(h('p', { class: 'cb-typed nt-moves' }, [
          r.name ? L('yourName') + ' ' + Math.round(r.name.from) + ' → ' + Math.round(r.name.to) + '. ' : '',
          wt && wf !== wt ? L('standing') + ': ' + SB.text.label('wordTier.' + wt + '.name') : '']));
        return h('section', { class: 'nt-result cb-piece cb-stock-bone' }, kids);
      }
      function afterJobs(host) {
        var jobs = [];
        try { jobs = SB.Jobs.forShow(S(), showId).filter(function (j) { return j.group === 'NIGHT' && j.status !== 'DONE' && j.status !== 'MOOT'; }); } catch (e) { jobs = []; }
        if (!jobs.length) return;
        host.appendChild(h('div', { class: 'nt-after cb-piece cb-stock-white' }, [D().word(L('after'), 18),
          h('ul', { class: 'nt-after-list' }, jobs.map(function (j) { return h('li', { class: 'cb-typed', text: j.label || j.type }); }))]));
      }
      /* before the doors: the town's number and your call on the tally scrap, the cardboard sign that opens the doors */
      function prelude() {
        /* round 4 (G41): the sign names load-in and doors, so the hour a band said it would arrive is not read as the doors */
        var host = region.sign, sh = curShow(), doors = sh && sh.bill && num(sh.bill.doors) ? signTimes(sh.bill.doors) : '';
        SB.UI.clear(host);
        paintDoor();
        put(host, NS().parts.sign(L('openL1'), L('openL2'), [doors, L('setsSay', { n: (view ? view.bands : []).length, cur: '' }).trim()].filter(Boolean).join(' · '), L('open'), 'open', begin));
        quiet(true);
        if (F() && host.querySelector('.nc-sign')) F().move(host.querySelector('.nc-sign'), 'stamp', { delay: 560, cue: 'stamp', cueAt: 83, cueOpts: { gain: -5 } });
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { try { var b = host.querySelector('[data-fk="open"]'); if (b) b.focus(); } catch (e) { /* fine */ } });
      }

      function paintStop(soft) {
        var host = region.stop, sh = curShow(), key, dec;
        if (!host) return;
        if (queue.length && !soft) return;
        if (phase === 'prelude') return;
        if (phase === 'settled' || (sh && sh.status === 'PLAYED')) {
          key = 'result:' + model.lines.length + ':' + (queue.length ? 'q' : 'd');
          if (key === stopKey) return;
          stopKey = key;
          SB.UI.clear(host); SB.UI.clear(region.result); SB.UI.clear(region.leave);
          host.className = 'nt-at nt-at--stop is-env'; quiet(false);
          host.appendChild(envelope(savedView, model.lines, true));
          try {
            var iq = sh && ((sh.result && sh.result.irl && sh.result.irl.settle) || (sh.night && sh.night.settled && sh.night.settled.irl)),
                it = iq && SB.Content && SB.Content.irl && SB.Content.irl.settle && SB.Content.irl.settle[String(iq).split(':')[1]],
                inode = it && it.line && SB.UI.parts && SB.UI.parts.irl ? SB.UI.parts.irl(it.line) : null;
            if (inode) host.appendChild(inode);
          } catch (e) { SB.log('warn', 'night', 'irl: ' + String(e && e.message)); }
          if (!queue.length && sh && sh.result && ratingsHere()) {
            /* spec 15: the rating screens are how the night is read; the old result and its way back to the desk are not
               offered, so nobody leaves before seeing them (the timer in drained() goes there by itself as well) */
            put(region.leave, NS().parts.sign(L('leaveL1'), L('leaveL2'), '', L('toRatings'), 'leave', goRatings, 'leave'));
          } else if (!queue.length && sh && sh.result) {
            region.result.appendChild(result(sh));
            afterJobs(region.result);
            put(region.leave, NS().parts.sign(L('leaveL1'), L('leaveL2'), '', L('toWeek'), 'leave', leave, 'leave'));
            if (F() && region.leave.querySelector('.nc-sign')) F().move(region.leave.querySelector('.nc-sign'), 'slap');
            paintPiles(); paintStamp();
          }
          return;
        }
        if (stop && stop.kind === 'DECISION' && stop.decision) {
          dec = stop.decision;
          key = 'dec:' + dec.id;
          if (key === stopKey) return;
          stopKey = key;
          SB.UI.clear(host);
          /* round 4 (G17): the slip of the last answer has had its time; left where it is, it lies over this note's words and tabs */
          clearSlip(); callHide(true);
          host.className = 'nt-at nt-at--stop is-note'; quiet(true);
          host.appendChild(noteFor(dec));
          if (SB.Sfx) SB.Sfx.noteIn();
          return;
        }
        if (stop && stop.kind === 'SETTLE' && phase === 'night') {
          key = 'env';
          if (key === stopKey) return;
          stopKey = key;
          SB.UI.clear(host);
          clearSlip(); callHide(false);      // nothing lies over the pay sheet
          host.className = 'nt-at nt-at--stop is-env is-sheet'; quiet(false);
          beginSettle();
          try { savedView = SB.Night.settleView(S(), showId); } catch (e) { savedView = null; }
          var node = null;
          if (savedView && savedView.rows && savedView.rows.length) { try { node = paySheet(savedView); } catch (e2) { SB.log('warn', 'night', 'pay sheet: ' + String(e2 && e2.message)); node = null; } }
          host.appendChild(node || envelope(savedView, savedView ? savedView.lines.map(function (l) { return { k: l.k, label: l.label, amount: l.amount, owed: l.amount, paid: l.paid }; }) : [], false));
          paintDoor(); paintPiles(); paintCrowd(); paintSetList(); paintStamp();
          if (!node && typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { try { var b = host.querySelector('.nt-tab:not([disabled])'); if (b) b.focus(); } catch (e) { /* fine */ } });
          return;
        }
        if (phase === 'night' && stopKey !== 'none') { stopKey = 'none'; quiet(false); SB.UI.clear(host); host.className = 'nt-at nt-at--stop'; }
      }

      /* ---------- the skeleton: the board, the doorway sheet past the table, the objects on it ---------- */
      function fit() {
        /* the board is 1280 x 800 of --p and fills the stage; with the walkthrough's strip up (css/story.css gives .nt a
           bottom band) it shrinks to what is left, so nothing of the night sits under the strip */
        var cw = region.stage ? region.stage.offsetWidth : 0, pb = 0, k = 1;        /* the board's own width: 1280 of --p, in px */
        if (!region.stage) return;
        try { pb = parseFloat(getComputedStyle(el).paddingBottom) || 0; } catch (e) { pb = 0; }
        if (cw > 0 && pb > 0) k = Math.max(0.3, Math.min(1, (el.clientHeight - pb) / (HT * cw / W)));
        el.style.setProperty('--k', k.toFixed(4));
      }
      function build() {
        var sh = curShow(), room = roomOf(), title;
        SB.UI.clear(el);
        region = {};
        look = doorLook(room, sh);
        quiet(false); seenLines = 0; heroKey = ''; callKey = '';
        try { fcard = SB.Forecast.card(S(), showId); } catch (e) { fcard = null; }
        title = [room ? room.name : '', sh ? SB.time.fmt(sh.day, 'long') : ''].filter(Boolean).join(' · ');
        ['door', 'setlist', 'watch', 'stamp', 'counter', 'call', 'callbar', 'cash', 'drink', 'piles', 'posts', 'sign', 'stop', 'slip', 'result', 'leave', 'now', 'actions'].forEach(function (k2) {
          region[k2] = h('div', { class: 'nt-at nt-at--' + k2 });
        });
        region.live = h('p', { class: 'cb-sr', aria: { live: 'polite' } });
        photo = NS().parts.photo(L('roomLabel'));
        region.stage = h('div', { class: 'nt-stage nc-stage nt-kind--' + lower(look.kind) + (look.rough ? ' is-rough' : '') }, [
          NS().parts.title(room ? room.name : L('title'), sh ? SB.time.fmt(sh.day, 'long') : ''),
          photo.el, region.door,
          look.curfew !== null ? NS().parts.stopTape(L('hardStop', { t: clock(look.curfew) })) : null,
          region.setlist, region.watch, region.stamp, region.call, region.callbar, region.piles, region.counter, region.drink, region.cash, region.posts, region.sign,
          region.stop, region.slip, region.result, region.leave, region.now, region.actions, region.live
        ]);
        region.stage.setAttribute('aria-label', title || L('title'));
        region.fit = h('div', { class: 'nt-fit' }, region.stage);
        el.appendChild(region.fit);
        fit();
        if (!onResize && typeof window !== 'undefined') { onResize = function () { fit(); }; window.addEventListener('resize', onResize); }
        if (!ro && typeof ResizeObserver === 'function') { try { ro = new ResizeObserver(function () { fit(); }); ro.observe(el); } catch (e) { ro = null; } }
        if (F()) { F().scrollbar(region.stop); F().scrollbar(region.result); }
        paint();
        paintButtons();
        /* the papers slap down one after another */
        if (F()) {
          var pieces = Array.prototype.slice.call(region.stage.querySelectorAll('.nc-piece'));
          pieces.forEach(function (pc, n) { pc.style.setProperty('--i', String(Math.min(n, 16))); pc.classList.add('mv-slap'); });
        }
      }

      /* ---------- start ---------- */
      function lostLog() {
        var s = S(), log = (s && s.week && s.week.log) || [];
        return log.filter(function (r) { return r && r.showId === showId && NIGHT_TYPES[r.t]; });
      }
      function settleLog() {
        var s = S(), log = (s && s.week && s.week.log) || [];
        return log.filter(function (r) { return r && r.showId === showId && r.t === 'SETTLE_LINE'; });
      }
      function emptyNote(text) {
        el.appendChild(h('div', { class: 'nt-empty cb-piece cb-stock-white' }, [h('p', { class: 'cb-typed', text: text }),
          D().act(L('toWeek'), L('toWeek'), 'back', function () { SB.UI.go('desk'); }, { size: 14 })]));
      }

      if (!show) emptyNote(L('noShow'));
      else {
        try { view = SB.Shows.view(S(), showId); } catch (e) { view = null; }
        if (show.status === 'PLAYED') {
          phase = 'settled';
          model = modelFrom(lostLog().concat(settleLog()));
          model.settled = true;
          build();
          paintStop();
        } else if (show.status === 'CONFIRMED' && show.night && show.night.at) {
          phase = 'night'; stop = show.night.at;
          queue = lostLog().slice();
          build();
          flush();
        } else if (show.status === 'CONFIRMED') {
          phase = 'prelude';
          build();
          prelude();
        } else emptyNote(L('notYet'));
      }

      return {
        update: function () { if (phase === 'night' || phase === 'settled') { paint(); paintButtons(); } },
        flush: flush,
        unmount: function () { alive = false; clearTimer(); if (callTimer) { clearTimeout(callTimer); callTimer = null; } if (ratingsTimer) { clearTimeout(ratingsTimer); ratingsTimer = null; } playing(false); if (ro) { try { ro.disconnect(); } catch (e) { /* fine */ } } if (onResize && typeof window !== 'undefined') window.removeEventListener('resize', onResize); }
      };
    }
  });
})(SB);
