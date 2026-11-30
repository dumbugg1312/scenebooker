'use strict';
// goals.test — round 3, lane w1-world: the engine reads that give the player something to aim at after show 1.
//   * SB.Rooms.nextUp: the next room up, what it wants, with trust only in words, and ready flipping with the real gate;
//   * SB.Patches.nearest: the unearned patches nearest to done;
//   * ratings rows carry the gear that would have helped (MICS for sound, PA in a room the booker supplies) until it is bought;
//   * SB.Requests.joinShow: a band asking for a night you hold goes on that bill as a guest, and the show still settles.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Rooms', 'Patches', 'Requests', 'Shows', 'Night'], 'goals')) return;
  const SB = H.fresh({ packs: ['pensacola'] });
  const E = SB.Enums, C = SB.Config;

  H.section(t, 'the next room up', () => {
    const st = H.newGame(SB, { seed: 'goals-1', tutorial: false });
    t.eq(SB.Rooms.nextUp(st), null, 'before any room has been played there is nothing to aim at');
    const rooms = Object.keys(st.rooms).map(id => st.rooms[id]).filter(r => r.open && (r.zoneId || 'city') === 'city').sort((a, b) => a.cap - b.cap);
    const small = rooms[0];
    small.playerShows = 1;
    const up = SB.Rooms.nextUp(st);
    t.ok(up && up.cap > small.cap, 'the next room is bigger than the biggest one played (' + (up && up.name) + ', ' + (up && up.cap) + ' against ' + small.cap + ')');
    t.ok(up && typeof up.who === 'string' && up.who.length > 0, 'it names the contact');
    t.eq(up && up.ready, false, 'a stranger is not ready');
    const trust = up.wants.filter(w => w.k === 'TRUST')[0];
    t.ok(!!trust, 'trust is one of the wants');
    t.ok(!/\d/.test(String(trust.have) + String(trust.need) + trust.text + trust.action), 'trust is in words, no digits: "' + trust.text + '"');
    t.ok(up.wants.every(w => ['FILL', 'SHOWS', 'RENT', 'TRUST'].indexOf(w.k) >= 0 && typeof w.met === 'boolean' && w.text), 'every want is a known kind with a met flag and a sentence');
    const fill = up.wants.filter(w => w.k === 'FILL')[0];
    t.ok(fill && typeof fill.have === 'number' && typeof fill.need === 'number' && /\d/.test(fill.text), 'the crowd is in numbers: "' + (fill && fill.text) + '"');
    /* the gate: every bigger room trusts the player and the deposit is on hand */
    /* the trust line asks for a stage above where the player stands, and reads straight through with a person's or a room's name */
    const order = ['SOUR', 'STRANGER', 'WORKING', 'TRUSTED', 'ALLY'];
    const words = order.map(k => SB.text.label('nextUp.stage.' + k, {}));
    const target0 = st.rooms[up.roomId];
    [15, 25, 35].forEach(rv => {
      target0.ownerRel = rv;
      const tr = SB.Rooms.nextUp(st).wants.filter(w => w.k === 'TRUST')[0];
      const hi = words.indexOf(tr.have), ni = words.indexOf(tr.need);
      t.ok(!tr.met && hi >= 0 && ni > hi, 'trust ' + rv + ': the stage asked for (' + tr.need + ') is above where you stand (' + tr.have + ')');
      t.ok(/They will book you once they see you as /.test(tr.text), 'it reads forward: "' + tr.text + '"');
    });
    target0.ownerRel = C.OWNER.start;
    const gate = room => SB.Rooms.card(st, room.id).canHold;
    rooms.forEach(r => { if (r.cap > small.cap) r.ownerRel = 100; });
    st.money.bank = 100000;
    const up2 = SB.Rooms.nextUp(st);
    t.ok(up2 && up2.ready === true, 'ready flips once the room would book you');
    t.ok(up2 && up2.wants.every(w => w.met), 'and every want is met');
    const target = st.rooms[up2.roomId];
    t.ok(SB.Rooms.askable(st, null).some(x => x.roomId === target.id && x.canAsk), 'the room list agrees: it can be asked');
  });

  H.section(t, 'the three nearest patches', () => {
    const st = H.newGame(SB, { seed: 'goals-2', tutorial: false });
    st.player.showsPlayed = 7;
    const c = SB.Chapters.ensure(st).counts;
    c.flyerSameDay = 3; c.secondToLast = 9; c.doneBy = 2; c.fourPeople = 4;
    const near = SB.Patches.nearest(st);
    t.ok(near.length <= 3 && near.length >= 1, 'at most three: ' + near.length);
    t.ok(near.every(p => p.have < p.need && p.have > 0 && p.id && p.name && p.text), 'each is short of done, with a count and a line');
    t.ok(near.every(p => ['FOUR_PEOPLE', 'OUT_OF_POCKET', 'COUCH'].indexOf(p.id) < 0), 'no shame patch is on the list');
    t.eq(near[0].id, 'SECOND_TO_LAST', 'the nearest comes first (9 of 10): ' + near.map(p => p.text).join(' | '));
    t.ok(/9 of 10/.test(near[0].text), 'the line carries the count: "' + near[0].text + '"');
    t.eq(SB.Patches.nearest(st, 1).length, 1, 'n caps the list');
    st.patches.SECOND_TO_LAST = { week: 1, refs: {} };
    t.ok(SB.Patches.nearest(st).every(p => p.id !== 'SECOND_TO_LAST'), 'an earned patch is left out');
  });

  H.section(t, 'gear on a cause', () => {
    const st = H.newGame(SB, { seed: 'goals-3', tutorial: false });
    const hall = Object.keys(st.rooms).map(id => st.rooms[id]).filter(r => (C.GEAR.ownKinds || []).indexOf(r.kind) < 0)[0];
    const house = Object.keys(st.rooms).map(id => st.rooms[id]).filter(r => (C.GEAR.ownKinds || []).indexOf(r.kind) >= 0)[0];
    function show(id, room) {
      st.shows[id] = { id: id, roomId: room.id, status: 'PLAYED', day: 10, bill: { slots: [] }, door: { price: 10 }, result: {
        heads: 30, par: { heads: 45 }, vsPar: 'UNDER', verdict: 'HELD', door: { gross: 300, price: 10 }, playerNet: 20,
        causes: [{ cause: 'SOUND', d: -6 }, { cause: 'ORDER', d: -3 }, { cause: 'NIGHT', d: 4 }], luck: [{ k: 'HEAT', d: -5, text: '' }] } };
    }
    const work = id => SB.Ratings.build(st, id).screens.filter(s => s.id === 'WORK')[0];
    show('g1', hall);
    let rows = work('g1').rows;
    const sound = rows.filter(r => r.cause === 'SOUND')[0];
    t.eq(sound && sound.gear, null, 'a sound loss in a room with its own PA carries no gear: the booker brings none there, so none would help');
    t.eq(rows.filter(r => r.cause === 'ORDER')[0].gear, null, 'a cause gear cannot help carries null');
    t.eq(work('g1').luck[0].gear, 'FANS', 'the heat carries FANS');
    show('g2', house);
    const soundG = id => work(id).rows.filter(r => r.cause === 'SOUND')[0].gear;
    t.eq(soundG('g2'), 'PA', 'in a room the booker supplies the sound for, with no PA, it is the PA');
    st.money.bank = 100000; st.money.fund = 100000;   // B6: gear comes out of the cash box
    t.ok(SB.Gear.buy(st, 'PA').ok !== false, 'PA bought');
    t.eq(soundG('g2'), 'MICS', 'then the mics');
    t.ok(SB.Gear.buy(st, 'MICS').ok !== false, 'MICS bought');
    t.eq(soundG('g2'), 'MONITOR', 'then the monitor');
    t.ok(SB.Gear.buy(st, 'MONITOR').ok !== false, 'MONITOR bought');
    t.eq(soundG('g2'), null, 'once all of it is bought the row carries null');
    t.eq(work('g1').luck[0].gear, 'FANS', 'other gear still shows');
  });

  H.section(t, 'the door count is praised only when the clicker was close', () => {
    const st = H.newGame(SB, { seed: 'goals-4', tutorial: false });
    const room = Object.keys(st.rooms).map(id => st.rooms[id])[0];
    function show(id, clicker, paid) {
      st.shows[id] = { id: id, roomId: room.id, status: 'PLAYED', day: 10, bill: { slots: [] }, door: { price: 7 }, result: {
        heads: paid, paid: paid, paidHeads: paid, clicker: clicker, par: { heads: 40 }, vsPar: 'ABOUT', verdict: 'HELD', door: { gross: paid * 7, price: 7 }, playerNet: 20,
        causes: [{ cause: 'DOOR_COUNT', d: 4 }, { cause: 'NIGHT', d: 3 }] } };
    }
    const right = id => SB.Ratings.build(st, id).screens.filter(s => s.id === 'RIGHT')[0].rows.map(r => r.cause);
    show('d1', { n: 1, mine: true }, 36);
    t.ok(right('d1').indexOf('DOOR_COUNT') < 0, 'a clicker at 1 against 36 paid earns no praise for the count');
    show('d2', { n: 7, mine: true }, 36);
    t.ok(right('d2').indexOf('DOOR_COUNT') < 0, 'a clicker at 7 against 36 paid earns none either');
    t.ok(right('d2').indexOf('NIGHT') >= 0, 'and the other rows stay');
    show('d3', { n: 35, mine: true }, 36);
    t.ok(right('d3').indexOf('DOOR_COUNT') >= 0, 'a clicker within a few of the cash box keeps the praise');
    show('d4', { n: 0, mine: false }, 36);
    t.ok(right('d4').indexOf('DOOR_COUNT') >= 0, 'a night the player never pressed is left to the door as before');
    t.eq(SB.Ratings.doorGapBig(st.shows.d1.result), true, 'the gap is exposed for the feed');
    t.eq(SB.Ratings.doorGapBig(st.shows.d3.result), false, 'a close count is not a big gap');
  });

  H.section(t, 'the ratings money is the receipt', () => {
    const st = H.newGame(SB, { seed: 'goals-5', tutorial: false });
    const room = Object.keys(st.rooms).map(id => st.rooms[id])[0];
    st.money.bank = 1105; st.money.fund = 37;
    st.shows.m1 = { id: 'm1', roomId: room.id, status: 'PLAYED', day: 10, bill: { slots: [] }, door: { price: 7 }, result: {
      heads: 36, paid: 36, par: { heads: 40 }, vsPar: 'ABOUT', verdict: 'HELD', door: { gross: 252, price: 7 }, playerNet: 17, causes: [],
      accounts: { door: 252, player: 17, pocket: 0, playerCosts: [{ label: 'Flyers', amount: 20 }], offTop: [], locals: [], upfront: [] },
      deltas: { you: { name: [1, 2], cash: [1105, 1142], regulars: [1, 2] }, bands: [], room: { rel: [0, 0] } } } };
    const made = SB.Night.receipt(st, 'm1').made;
    t.eq(made, 17, 'the receipt says you made 17');
    const you = () => SB.Ratings.build(st, 'm1').screens.filter(s => s.id === 'YOU')[0];
    let cash = you().bars.filter(b => b.k === 'cash')[0];
    t.eq(cash.to - cash.from, 17, 'the cash bar moves by the receipt figure, not by 37');
    t.eq(cash.made, 17, 'and carries it');
    t.eq(cash.to, 1142, 'it ends at what the booker has now: the bank and the cash box together');
    t.eq([cash.bank, cash.fund], [1105, 37], 'with the two pots named, so the bank figure agrees with the state');
    t.eq(cash.other, 0, 'nothing else moved it');
    st.money.ledger.push({ day: 10, pot: 'BANK', amount: 90, cat: 'WAGES', memo: '', showId: null });
    st.money.bank += 90;
    cash = you().bars.filter(b => b.k === 'cash')[0];
    t.eq(cash.other, 90, 'pay that came in after the show is kept on its own line');
    t.eq(cash.made, 17, 'the show figure does not change');
    t.eq(cash.to, 1232, 'and the end figure is still the state');
  });

  H.section(t, 'the friend\'s weekday follows the room\'s offer', () => {
    const st = H.newGame(SB, { seed: 'goals-4' });
    const mk = SB.Shows.create(st, { requestId: 'q1' });
    t.ok(mk && mk.ok !== false, 'the first request has a draft show');
    const w = SB.Chapters.walk(st);
    t.ok(w.show && typeof w.day === 'number', 'the guided show has a day to start with');
    const asked = w.day, offered = asked + 3;
    const roomId = Object.keys(st.rooms)[0];
    st.asks = st.asks || {};
    st.asks['a-test'] = { id: 'a-test', kind: 'ROOM_DATES', showId: w.show.id, toId: roomId, status: 'YES', offer: { roomId: roomId, showId: w.show.id, open: [offered, offered + 7], until: 999, status: 'OPEN' } };
    const w2 = SB.Chapters.walk(st);
    t.eq(w2.day, offered, 'once a room has offered a night, that night is the show\'s day');
    t.eq(SB.time.dow(w2.day), SB.time.dow(offered), 'and the weekday follows it');
    const slots = SB.Chapters.slots(st, 'tutorial');
    t.eq(slots.dow, SB.time.fmt(offered, 'dow'), 'the texts say that weekday: ' + slots.dow);
    st.asks['a-test'].offer.status = 'LAPSED';
    t.eq(SB.Chapters.walk(st).day, asked, 'a lapsed offer changes nothing');
  });

  H.section(t, 'a band asking for a night you hold', () => {
    const f = golden.build(SB, { notebook: true });
    const st = f.state, show = f.show;
    const slots0 = show.bill.slots.length;
    const proto = st.bands[show.bill.slots[0].bandId];
    function addBandReq(id, guarantee) {
      const b = JSON.parse(JSON.stringify(proto)); b.id = id; b.name = 'Guest ' + id; b.local = false;
      st.bands[id] = b;
      st.requests['q-' + id] = { id: 'q-' + id, kind: 'TOUR', bandId: id, status: 'NEW', dates: [show.day], ask: { guarantee: guarantee, pct: 0 }, offers: [], hid: {}, signals: [], fromId: null, template: 'TOUR', messageId: null };
      return 'q-' + id;
    }
    const q1 = addBandReq('gx1', 60), q2 = addBandReq('gx2', 40);
    const v = SB.Requests.view(st, q1);
    t.eq(v.dates[0].own, 's1', 'the date names your own show');
    t.ok(v.dates[0].clash.every(n => n !== (st.rooms[show.roomId] || {}).name), 'your own room is not listed among the busy ones');
    t.ok(slots0 <= 3, 'room for one more');
    const r = SB.Requests.joinShow(st, q1, 's1');
    t.ok(r && r.ok !== false && Array.isArray(r.records), 'they join: ' + JSON.stringify(r && r.why));
    const sl = show.bill.slots.filter(x => x.bandId === 'gx1')[0];
    t.ok(sl && sl.guest === true && sl.role === 'LOCAL' && sl.pay === 'FLAT' && sl.fee === 60 && sl.confirmed, 'a guest local slot, paid flat, fee 60: ' + JSON.stringify(sl));
    t.eq(st.requests[q1].status, 'ACCEPTED', 'the request is accepted');
    t.eq(st.requests[q1].showId, 's1', 'with the show id');
    show.bill.slots = show.bill.slots.slice(0, 4);
    while (show.bill.slots.length < 4) show.bill.slots.push(Object.assign({}, show.bill.slots[0], { bandId: 'pad' + show.bill.slots.length }));
    const r2 = SB.Requests.joinShow(st, q2, 's1');
    t.eq(r2 && r2.ok, false, 'a full bill refuses');
    t.eq(st.requests[q2].status, 'NEW', 'and the request stays open');
    t.eq(SB.Requests.joinShow(st, 'nope', 's1').ok, false, 'a request that is gone is refused');
  });

  H.section(t, 'a guest is paid like a local and the show settles', () => {
    const f = golden.build(SB, { notebook: true });
    f.withLuck(); f.show.night = null;
    const st = f.state, show = f.show;
    const proto = st.bands[show.bill.slots[0].bandId];
    const b = JSON.parse(JSON.stringify(proto)); b.id = 'gx3'; b.name = 'Guest gx3'; b.local = false; st.bands.gx3 = b;
    st.requests.qg = { id: 'qg', kind: 'TOUR', bandId: 'gx3', status: 'NEW', dates: [show.day], ask: { guarantee: 50 }, offers: [], hid: {}, signals: [], fromId: null, template: 'TOUR', messageId: null };
    t.eq(SB.Requests.joinShow(st, 'qg', 's1').ok !== false, true, 'joined');
    SB.Night.auto(st, 's1', { untilSettle: true, settle: 'FAIR' });
    const sv = SB.Night.settleView(st, 's1');
    t.ok(sv && sv.lines.every(l => l.amount >= 0 && isFinite(l.amount)), 'every settle line is a plain number');
    const locals = sv.lines.filter(l => l.k === 'LOCAL').reduce((s, l) => s + l.amount, 0);
    t.near(locals, 80 + 50, 2, 'the guest is paid their $50 beside the locals\' $80 (' + locals + ')');
    const r = SB.Night.settle(st, 's1', { shortfall: null, keep: Math.max(0, sv.split.fairMax), extraToLocals: 0, gas: 0 });
    t.ok(r && r.ok !== false, 'the night settles');
    t.eq(st.shows.s1.status, 'PLAYED', 'the show is PLAYED');
  });
};
