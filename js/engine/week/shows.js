/* Scene Booker — engine/week/shows.js   (E1b)
 * SB.Shows: a show from draft to played. The bill, the door, the deal, the crew, moving and cancelling.
 * The player always works their own door: the crew is sound, security (sometimes), the floor and lodging.
 * Spec: design/spec/02-engine.md 2.3, 7.11, 7.12; 01-state 2.6.
 *
 * Besides the manifest this module exports one internal Mail needs and the manifest has no name for:
 *   assignCrew(state, showId, role, personId) -> void   sets a crew role on an answered ask (no checks)
 */
SB.module('Shows', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;

  var ROLES = ['sound', 'security', 'floor', 'lodging'];
  var DOORS_EVENING = 1140;          // 7 p.m.
  var DOORS_MATINEE = 900;           // SPEC?: no default doors time is given for a matinee; 3 p.m.

  /* ------------------------------------------------------------------ */
  /* helpers                                                             */
  /* ------------------------------------------------------------------ */

  function today(state) { return (state.clock && typeof state.clock.day === 'number') ? state.clock.day : 0; }
  function over(state) { return !!(state.clock && state.clock.phase === 'OVER'); }
  function no(code) { return U.no(code, SB.text.label('refuse.' + code)); }
  function getShow(state, showId, where) {
    var s = state.shows && state.shows[showId];
    if (!s) SB.fail(where || 'Shows', 'unknown show "' + showId + '"');
    return s;
  }
  function roomOf(state, show) { return show && show.roomId && state.rooms ? state.rooms[show.roomId] || null : null; }
  function bandOf(state, id) { return state.bands ? state.bands[id] || null : null; }
  function log(state, records) {
    records = (records || []).filter(Boolean);
    if (records.length && SB.Week && SB.Week.log) SB.Week.log(state, records);
    return records;
  }
  function ensure(state, show) { if (SB.Jobs && SB.Jobs.ensure) SB.Jobs.ensure(state, show.id); }
  function cityZoneId(state) {
    var k, z;
    if (state.zones) for (k in state.zones) { z = state.zones[k]; if (z && z.kind === 'CITY') return z.id || k; }
    return 'city';
  }
  function slotIndex(show, bandId) {
    var i, s = show.bill.slots;
    for (i = 0; i < s.length; i++) if (s[i].bandId === bandId) return i;
    return -1;
  }
  function isPerm(a, b) {
    if (!Array.isArray(a) || a.length !== b.length) return false;
    var x = a.slice().sort(), y = b.slice().sort(), i;
    for (i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  function trustRecord(state, bandId, k, showId, scale) {
    if (!SB.Bands || !SB.Bands.addTrust) return null;
    return SB.Bands.addTrust(state, bandId, k, { showId: showId, scale: scale == null ? 1 : scale });
  }
  /* A ranged trust event (CANCELLED: [-25, -5]) placed so that its size is `target`. */
  function scaleFor(k, target) {
    var size = C.TRUST_EVENTS[k] && C.TRUST_EVENTS[k].size;
    if (!Array.isArray(size) || target == null) return 1;
    return U.clamp((target - size[0]) / (size[1] - size[0]), 0, 1);
  }

  function emptyPromo() {
    return { announce: null, announceHadFlyer: false, flyer: null, printed: null, print: null, runs: {}, listings: null,
             mail: null, push: null, dayOf: false, paid: null, ad: null, shares: {}, handouts: [], invites: [], roomPosted: false };
  }

  /* set times: the first set starts SET.doorsLead after doors; each changeover is SET.changeover */
  function retime(show) {
    var b = show.bill, t = b.doors + C.SET.doorsLead, i;
    b.times = [];
    for (i = 0; i < b.slots.length; i++) {
      b.times.push(t);
      t += (b.slots[i].minutes || C.SET.def) + (i < b.slots.length - 1 ? C.SET.changeover : 0);
    }
    b.ends = b.slots.length ? t : null;
  }
  function minutesOk(m) {
    m = Math.round(Number(m));
    if (!isFinite(m)) return C.SET.def;
    m = Math.round(m / C.SET.step) * C.SET.step;
    return U.clamp(m, C.SET.min, C.SET.max);
  }

  /* Flyer order when never set: touring bands first, then locals by tierPublic, highest first. */
  function defaultBilling(state, show) {
    return show.bill.slots.slice().sort(function (a, c) {
      var ta = a.role === 'TOURING' ? 1 : 0, tc = c.role === 'TOURING' ? 1 : 0, ba, bc;
      if (ta !== tc) return tc - ta;
      ba = bandOf(state, a.bandId); bc = bandOf(state, c.bandId);
      return ((bc && bc.tierPublic) || 0) - ((ba && ba.tierPublic) || 0);
    }).map(function (s) { return s.bandId; });
  }
  function billing(state, show) {
    var b = show.bill.billing && show.bill.billing.length ? show.bill.billing.filter(function (id) { return slotIndex(show, id) >= 0; }) : null;
    if (!b) return defaultBilling(state, show);
    show.bill.slots.forEach(function (s) { if (b.indexOf(s.bandId) < 0) b.push(s.bandId); });
    return b;
  }

  function playerHold(state, roomId, day, showId) {
    var room = state.rooms ? state.rooms[roomId] : null, cell, i, h, rank = 0;
    if (!room || !room.calendar) return null;
    cell = room.calendar[day];
    if (!cell || !cell.holds) return null;
    for (i = 0; i < cell.holds.length; i++) {
      h = cell.holds[i];
      if (h.state !== 'CONFIRMED') rank++;
      if (h.by === 'player' && (h.showId == null || h.showId === showId)) return { rank: Math.max(1, rank), expires: h.expires == null ? null : h.expires };
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* create, get, list, view                                             */
  /* ------------------------------------------------------------------ */

  function create(state, spec) {
    var req = null, day, id, show, k, ask;
    if (over(state)) return no('OVER');
    spec = spec || {};
    if (SB.Bands && SB.Bands.ensurePlayerBand) SB.Bands.ensurePlayerBand(state);   // the player's own band, if setup named one
    if (!state.shows) state.shows = {};
    if (spec.requestId) {
      req = state.requests ? state.requests[spec.requestId] : null;
      if (!req) SB.fail('Shows.create', 'unknown request "' + spec.requestId + '"');
      for (k in state.shows) {
        if (state.shows[k].requestId === spec.requestId && state.shows[k].status !== 'CANCELLED') return no('ALREADY');
      }
      if (req.status === 'PASSED' || req.status === 'LAPSED' || req.status === 'IGNORED' || req.status === 'WITHDRAWN') return no('INVALID');
      day = req.dates && req.dates.length ? req.dates[0] : null;
      if (day == null) SB.fail('Shows.create', 'request "' + spec.requestId + '" has no dates');
    } else if (spec.own) {
      /* spec 15 section 3: a local show starts from the nights the player would ask rooms about (spec.days); it sits
       * on the first of them until a room's night is taken (Rooms.take moves it) */
      if (Array.isArray(spec.days) && spec.days.length) {
        spec = U.copy(spec);
        spec.days = spec.days.filter(function (d) { return typeof d === 'number' && d === Math.floor(d); }).sort(function (a, b) { return a - b; });
        if (spec.day == null) spec.day = spec.days[0];
      }
      day = spec.day;
      if (typeof day !== 'number' || day !== Math.floor(day)) SB.fail('Shows.create', 'an own show needs a whole day number');
      if (day <= today(state)) return no('INVALID');
    } else SB.fail('Shows.create', 'spec needs requestId or own');

    id = U.newId(state, 's');
    ask = req && req.ask ? req.ask : null;
    show = {
      id: id, status: 'DRAFT',
      requestId: req ? req.id : null,
      origin: req ? (req.day == null ? null : req.day) : null,
      day: day, slot: 'EVENING', roomId: null, zoneId: cityZoneId(state),
      label: 'NORMAL',
      tags: req ? [] : (spec.tags || []).filter(function (t) { return E.FLYER_TAG[t]; }),
      benefitFor: req ? null : (spec.benefitFor || null),
      deal: ask ? { shape: ask.shape || 'DOOR', guarantee: ask.guarantee || 0, pct: ask.pct == null ? 1 : ask.pct, afterCosts: true,
                    lodging: !!ask.lodging, meal: !!ask.meal, written: true, agreedDay: null }
                : { shape: 'DOOR', guarantee: 0, pct: 0, afterCosts: true, lodging: false, meal: false, written: true, agreedDay: null },
      bill: { slots: [], billing: [], locked: false, lockedDay: null, doors: DOORS_EVENING, times: [], ends: null },
      door: { price: C.DOOR.def, donation: false, suggested: null, ages: 'ALL', comps: 0, sheet: true, address: null },
      crew: { sound: null, security: null, floor: null, lodging: null }, insure: false,
      hold: null, confirmedDay: null,
      promo: emptyPromo(),
      prep: { advance: null, gear: null, neighbors: null, dayBefore: null, food: null, rules: null, lodging: null },
      flyer: null, mods: {}, jobs: [], cancelled: null, night: null, result: null
    };
    if (!req && spec.days && spec.days.length) show.askDays = spec.days.slice();
    state.shows[id] = show;
    ensure(state, show);
    return U.yes({ showId: id });
  }

  function get(state, showId) { return getShow(state, showId, 'Shows.get'); }

  function list(state, filter) {
    var out = [], k, s;
    filter = filter || {};
    if (!state.shows) return out;
    for (k in state.shows) {
      s = state.shows[k];
      if (filter.status && (Array.isArray(filter.status) ? filter.status.indexOf(s.status) < 0 : s.status !== filter.status)) continue;
      if (filter.fromDay != null && s.day < filter.fromDay) continue;
      if (filter.toDay != null && s.day > filter.toDay) continue;
      out.push(s);
    }
    return out.sort(function (a, b) { return a.day - b.day || (a.id < b.id ? -1 : 1); });
  }

  /* a view reads the show's guess for the card, the money and the break-even: SB.Forecast.reading works it out once */
  function view(state, showId) {
    return SB.Forecast && SB.Forecast.reading ? SB.Forecast.reading(state, function () { return viewNow(state, showId); }) : viewNow(state, showId);
  }
  function viewNow(state, showId) {
    var show = getShow(state, showId, 'Shows.view'), terms = null, flags, rules = null;
    if (show.roomId && SB.Rooms && SB.Rooms.terms) terms = SB.Rooms.terms(state, show.roomId, show.id);
    if (SB.Rooms && SB.Rooms.crewRules) rules = SB.Rooms.crewRules(state, show.roomId, show.id);
    return {
      show: show,
      room: show.roomId && SB.Rooms ? SB.Rooms.card(state, show.roomId) : null,
      bands: show.bill.slots.map(function (s, i) {
        flags = SB.Harm && SB.Harm.flags ? SB.Harm.flags(state, s.bandId) : { listed: [] };
        return { slot: i, band: SB.Bands.card(state, s.bandId), start: show.bill.times[i] == null ? null : show.bill.times[i],
                 minutes: s.minutes, pay: s.pay, fee: s.fee, confirmed: !!s.confirmed, listed: !!(flags && flags.listed && flags.listed.length) };
      }),
      billing: billing(state, show),
      jobs: SB.Jobs.forShow(state, show.id),
      forecast: SB.Forecast.card(state, show.id),
      accounts: SB.Money.showAccounts(state, show.id),
      deal: show.deal,
      needsToConfirm: terms && terms.needs ? terms.needs.map(function (n) { return { k: n.k, text: n.text, met: !!n.met }; }) : [],
      canAnnounce: show.status === 'CONFIRMED',
      /* security (hired like sound, sometimes required) and event insurance (bought when the date confirms) */
      security: rules ? rules.security : null,
      insurance: rules ? rules.insurance : null
    };
  }

  /* ------------------------------------------------------------------ */
  /* the bill                                                            */
  /* ------------------------------------------------------------------ */

  function live(show) { return show.status === 'DRAFT' || show.status === 'CONFIRMED'; }

  function setBill(state, showId, bill) {
    var show = getShow(state, showId, 'Shows.setBill'), b = show.bill, oldIdx = {}, records = [], order;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    bill = bill || {};
    order = bill.order || b.slots.map(function (s) { return s.bandId; });
    if (!isPerm(order, b.slots.map(function (s) { return s.bandId; }))) return no('INVALID');
    b.slots.forEach(function (s, i) { oldIdx[s.bandId] = i; });
    b.slots = order.map(function (id) { return b.slots[oldIdx[id]]; });
    if (bill.order && order.some(function (id, i) { return oldIdx[id] !== i; })) b.ordered = true;   // the player set the running order: the touring band stays where they put it
    if (bill.minutes) b.slots.forEach(function (s) { if (bill.minutes[s.bandId] != null) s.minutes = minutesOk(bill.minutes[s.bandId]); });
    if (bill.doors != null) {
      if (typeof bill.doors !== 'number' || !isFinite(bill.doors)) return no('INVALID');
      b.doors = Math.round(bill.doors);
    }
    retime(show);
    /* after the lock, a band moved down the night (to an earlier set) takes it as a bump */
    if (b.locked) b.slots.forEach(function (s, i) {
      if (i < oldIdx[s.bandId] && s.confirmed) records.push(trustRecord(state, s.bandId, 'BUMPED', show.id));
    });
    ensure(state, show);
    records = log(state, records);
    if (SB.Tutorial && SB.Tutorial.notify) SB.Tutorial.notify(state, 'BILL', { showId: show.id });
    return U.yes({ records: records });
  }

  function setBilling(state, showId, order) {
    var show = getShow(state, showId, 'Shows.setBilling');
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    if (show.promo && show.promo.printed != null) return no('LOCKED');
    if (!isPerm(order, show.bill.slots.map(function (s) { return s.bandId; }))) return no('INVALID');
    show.bill.billing = order.slice();
    return U.yes();
  }

  function setDoor(state, showId, door) {
    var show = getShow(state, showId, 'Shows.setDoor'), room = roomOf(state, show), d = show.door, announced, ages, addrRoom;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    door = door || {};
    announced = show.promo && show.promo.announce != null;
    if (door.price != null) {
      if (typeof door.price !== 'number' || !isFinite(door.price) || door.price < 0) return no('INVALID');
    }
    if (door.suggested != null && (typeof door.suggested !== 'number' || door.suggested < 0)) return no('INVALID');
    if (door.ages != null) {
      ages = door.ages;
      if (!E.AGES[ages]) return no('INVALID');
      if (room && room.ages && room.ages.indexOf(ages) < 0 && !(ages === 'ALL' && show.slot === 'MATINEE' && room.matinee)) {
        return U.no('INVALID', SB.text.has('strings.refuse.AGES') ? SB.text.label('refuse.AGES') : SB.text.label('refuse.INVALID'));
      }
    }
    addrRoom = room && C.CHANNELS.ADDRESS.kinds.indexOf(room.kind) >= 0;
    if (door.address !== undefined && door.address !== null) {
      if (!E.ADDRESS[door.address]) return no('INVALID');
      if (!addrRoom) return no('INVALID');
      if (announced && door.address !== d.address) return no('LOCKED');
    }
    if (door.price != null) d.price = Math.round(door.price);
    if (door.donation != null) d.donation = !!door.donation;
    if (door.suggested !== undefined) d.suggested = door.suggested == null ? null : Math.round(door.suggested);
    if (door.ages != null) d.ages = door.ages;
    if (door.sheet != null) d.sheet = !!door.sheet;
    if (door.address != null) d.address = door.address;
    if (addrRoom && d.address == null) d.address = C.USUAL.address;
    if (!addrRoom) d.address = null;
    ensure(state, show);
    return U.yes();
  }

  function setLabel(state, showId, label, tags) {
    var show = getShow(state, showId, 'Shows.setLabel');
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    if (show.promo && show.promo.announce != null) return no('LOCKED');
    if (label != null && !E.LABEL[label]) return no('INVALID');
    if (tags != null && (!Array.isArray(tags) || tags.some(function (t) { return !E.FLYER_TAG[t]; }))) return no('INVALID');
    if (label != null) show.label = label;
    if (tags != null) {
      show.tags = tags.slice();
      if (show.tags.indexOf('BENEFIT') < 0) show.benefitFor = null;
    }
    return U.yes();
  }

  function setDeal(state, showId, deal, agreed) {
    var show = getShow(state, showId, 'Shows.setDeal'), d = show.deal || {}, k;
    deal = deal || {};
    for (k in deal) if (Object.prototype.hasOwnProperty.call(deal, k) && k !== 'agreedDay') d[k] = deal[k];
    if (d.shape && !E.DEAL[d.shape]) SB.fail('Shows.setDeal', 'unknown deal shape "' + d.shape + '"');
    if (d.guarantee != null) d.guarantee = Math.max(0, Math.round(d.guarantee));
    if (agreed) d.agreedDay = today(state);
    show.deal = d;
    ensure(state, show);
  }

  function askedYes(state, showId, kinds, personId) {
    var k, a;
    if (!state.asks) return false;
    for (k in state.asks) {
      a = state.asks[k];
      if (a.showId === showId && kinds.indexOf(a.kind) >= 0 && a.toId === personId && a.status === 'YES') return true;
    }
    return false;
  }

  function assignCrew(state, showId, role, personId) {
    var show = getShow(state, showId, 'Shows.assignCrew');
    if (ROLES.indexOf(role) < 0) SB.fail('Shows.assignCrew', 'unknown crew role "' + role + '"');
    show.crew[role] = personId || null;
    if (personId && personId !== 'player' && role !== 'lodging' && state.player) {
      if (!state.player.usual) state.player.usual = { sound: null, security: null, floor: null };
      state.player.usual[role] = personId;
    }
    if (role === 'lodging') show.prep.lodging = personId ? today(state) : null;
    ensure(state, show);
    if (SB.Tutorial && SB.Tutorial.notify) SB.Tutorial.notify(state, 'SOUND', { showId: show.id, role: role });
  }

  function setCrew(state, showId, role, personId) {
    var show = getShow(state, showId, 'Shows.setCrew');
    if (over(state)) return no('OVER');
    if (ROLES.indexOf(role) < 0) SB.fail('Shows.setCrew', 'unknown crew role "' + role + '"');
    if (!live(show)) return no('LOCKED');
    if (personId == null || personId === '') { assignCrew(state, showId, role, null); return U.yes(); }
    if (personId === 'player') {
      /* sound too: the house PA, or a friend who knows a board, runs it for nothing (design call D2.16) */
      if (role !== 'floor' && role !== 'lodging' && role !== 'sound') return no('INVALID');
      assignCrew(state, showId, role, 'player'); return U.yes();
    }
    if (!(state.people && state.people[personId]) && !(SB.People && SB.People.get(state, personId))) SB.fail('Shows.setCrew', 'unknown person "' + personId + '"');
    if (role !== 'floor') {
      var kinds = role === 'lodging' ? ['LODGING'] : ['CREW'];
      if (!askedYes(state, showId, kinds, personId)) return U.no('NEEDS', SB.text.label('refuse.NEEDS'));
    }
    assignCrew(state, showId, role, personId);
    return U.yes();
  }

  /* Event insurance (C.INSURANCE): on or off before the date confirms, bought when it does; turned on after, it is bought
   * now. Once paid for it stays. */
  function setInsurance(state, showId, on) {
    var show = getShow(state, showId, 'Shows.setInsurance'), room = roomOf(state, show), bought, cost, res;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    bought = SB.Rooms && SB.Rooms.insuranceBought ? SB.Rooms.insuranceBought(state, show.id) : 0;
    if (!on) {
      if (bought > 0) return U.no('LOCKED', SB.text.label('refuse.LOCKED_PAID'));
      show.insure = false;
      ensure(state, show);
      return U.yes();
    }
    if (show.status === 'CONFIRMED' && !(bought > 0) && room) {
      cost = SB.Rooms.insuranceCost(state, room);
      if (cost > 0) {
        if (!SB.Money.canCover(state, cost)) return no('NO_MONEY');
        res = SB.Money.spend(state, cost, 'INSURANCE', room.name || '', { showId: show.id });
        if (res && res.ok === false) return no('NO_MONEY');
      }
    }
    show.insure = true;
    ensure(state, show);
    return U.yes();
  }

  /* The touring band plays second to last on a bill of three or more, and on top of a bill of two: the room is fullest
   * then (fix list 1.9, D3). Not once the player has set the running order themselves, and never after the lock. */
  function settleTouring(show) {
    var b = show.bill, t = -1, n = b.slots.length, want, e;
    if (b.ordered || b.locked || n < 2) return;
    b.slots.forEach(function (s, k) { if (s.role === 'TOURING' && t < 0) t = k; });
    if (t < 0) return;
    want = n >= 3 ? n - 2 : n - 1;
    if (t === want) return;
    e = b.slots.splice(t, 1)[0];
    b.slots.splice(want, 0, e);
  }

  /* The player's own band onto the bill: no ask, no fee, a free local (fix list 4.9). It takes its place like any local
   * band: the slot asked for. Refused when it is already on, or the bill is locked, or the band plays another show that night. */
  function addOwnBand(state, showId, want) {
    var show = getShow(state, showId, 'Shows.addOwnBand'), id, b;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    if (show.bill.locked) return no('LOCKED');
    id = SB.Bands && SB.Bands.ensurePlayerBand ? SB.Bands.ensurePlayerBand(state) : null;
    if (!id) return no('INVALID');
    b = bandOf(state, id);
    if (slotIndex(show, id) >= 0) return no('ALREADY');
    if (b && SB.Bands.isFree && !SB.Bands.isFree(state, id, show.day)) return no('INVALID');
    addBand(state, showId, id, { role: 'LOCAL', pay: 'FREE', fee: 0, want: want });
    return U.yes();
  }

  /* A band that left the bill but is still willing goes back in with one press, on the terms it had (fix list 0.12). */
  function putBack(state, showId, bandId) {
    var show = getShow(state, showId, 'Shows.putBack'), list = show.bill.dropped || [], d = null, i;
    if (over(state)) return no('OVER');
    if (!live(show) || show.bill.locked) return no('LOCKED');
    for (i = 0; i < list.length; i++) if (list[i].bandId === bandId && list[i].willing) { d = list[i]; break; }
    if (!d || !bandOf(state, bandId)) return no('INVALID');
    if (slotIndex(show, bandId) >= 0) return no('ALREADY');
    if (SB.Bands.isFree && !SB.Bands.isFree(state, bandId, show.day)) return no('INVALID');
    addBand(state, showId, bandId, { role: d.role || 'LOCAL', pay: d.pay || 'FREE', fee: d.fee || 0, want: d.want || undefined });
    list.splice(i, 1);
    return U.yes({ said: (bandOf(state, bandId).name || 'They') + ' are back on the bill.' });
  }

  /* The house rules the host puts on the flyer (fix list 2.18): the list a show carries. From show two the player picks them. */
  var RULE_KEYS = ['ALL_AGES', 'NO_STREET_DRINKS', 'PARK_ON_STREET', 'MUSIC_OFF', 'GIVE_AT_DOOR', 'NO_GLASS', 'NO_SMOKING'];
  function setHouseRules(state, showId, rules) {
    var show = getShow(state, showId, 'Shows.setHouseRules'), out = [], i;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    if (!Array.isArray(rules)) return no('INVALID');
    for (i = 0; i < rules.length; i++) if (RULE_KEYS.indexOf(rules[i]) >= 0 && out.indexOf(rules[i]) < 0) out.push(rules[i]);
    show.houseRules = out;
    return U.yes();
  }

  function addBand(state, showId, bandId, slot) {
    var show = getShow(state, showId, 'Shows.addBand'), b = show.bill, i, entry, at;
    slot = slot || {};
    if (!bandOf(state, bandId) && !(SB.Bands && SB.Bands.get(state, bandId))) SB.fail('Shows.addBand', 'unknown band "' + bandId + '"');
    i = slotIndex(show, bandId);
    if (i >= 0) {
      entry = b.slots[i];
      entry.confirmed = true;
      if (slot.pay !== undefined) entry.pay = slot.pay;
      if (slot.fee != null) entry.fee = slot.fee;
      if (slot.askId) entry.askId = slot.askId;
      if (slot.role) entry.role = slot.role;
    } else {
      entry = { bandId: bandId, role: slot.role === 'TOURING' ? 'TOURING' : 'LOCAL', minutes: minutesOk(slot.minutes == null ? C.SET.def : slot.minutes),
                pay: slot.role === 'TOURING' ? null : (slot.pay || 'FREE'), fee: Math.max(0, Math.round(slot.fee || 0)),
                askId: slot.askId || null, confirmed: slot.confirmed === false ? false : true };
      if (slot.want === 'OPEN' || slot.want === 'CLOSE') entry.want = slot.want;
      /* in play order: where it was asked to play (first, last), else before the closer */
      if (entry.want === 'OPEN') at = 0;
      else if (entry.want === 'CLOSE') at = b.slots.length;
      else at = b.slots.length >= 1 && b.slots[b.slots.length - 1].want !== 'OPEN' ? b.slots.length - 1 : b.slots.length;
      b.slots.splice(at, 0, entry);
      if (b.billing && b.billing.length) {
        if (entry.role === 'TOURING') b.billing.unshift(bandId); else b.billing.push(bandId);
      }
    }
    settleTouring(show);
    retime(show);
    ensure(state, show);
    if (SB.Tutorial && SB.Tutorial.notify) SB.Tutorial.notify(state, 'BILL', { showId: show.id });
  }

  function withdrawAsksFor(state, show, bandId) {
    var k, a, records = [];
    if (!state.asks) return records;
    for (k in state.asks) {
      a = state.asks[k];
      if (a.showId === show.id && a.toId === bandId && (a.status === 'QUEUED' || a.status === 'SENT') && SB.Mail && SB.Mail.withdraw) {
        var r = SB.Mail.withdraw(state, a.id);
        if (r && r.records) records = records.concat(r.records);
      }
    }
    return records;
  }

  /* Money paid up front (SB.Bands chargeUpfront) comes back when the band or the room calls it off, or a storm does;
   * a band the player bumps, or a show the player cancels, keeps it. Marked on the slot so it is never paid back twice. */
  function giveBackUpfront(state, show, sl) {
    var up = sl && typeof sl.upfront === 'number' ? sl.upfront : 0, b;
    if (!sl || sl.upfrontBack) return;
    if (!up && sl.askId && state.asks && state.asks[sl.askId] && state.asks[sl.askId].upfront > 0) up = state.asks[sl.askId].upfront;
    if (!(up > 0) || !SB.Money || !SB.Money.earn) return;
    b = bandOf(state, sl.bandId);
    sl.upfrontBack = true;
    SB.Money.earn(state, up, 'LOCAL', (b ? b.name : 'A band') + ' (gave back)', { bandId: sl.bandId, showId: show.id });
  }

  function dropBand(state, showId, bandId, why) {
    var show = getShow(state, showId, 'Shows.dropBand'), b = show.bill, i = slotIndex(show, bandId), records = [], pendingAsk = false, k, a;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    if (state.asks) for (k in state.asks) {
      a = state.asks[k];
      if (a.showId === show.id && a.toId === bandId && (a.status === 'QUEUED' || a.status === 'SENT')) pendingAsk = true;
    }
    if (i < 0 && !pendingAsk) return no('INVALID');
    if (pendingAsk) records = records.concat(withdrawAsksFor(state, show, bandId));   // Mail.withdraw charges DROPPED_ASK
    if (i >= 0) {
      if (why !== 'BAND' && why !== 'ROOM' && b.slots[i].confirmed) records.push(trustRecord(state, bandId, 'BUMPED', show.id));
      if (why === 'BAND' || why === 'ROOM') giveBackUpfront(state, show, b.slots[i]);
      b.slots.splice(i, 1);
      if (b.billing) b.billing = b.billing.filter(function (id) { return id !== bandId; });
      retime(show);
    }
    ensure(state, show);
    records = log(state, records);
    return U.yes({ records: records });
  }

  function lock(state, showId, day) {
    var show = getShow(state, showId, 'Shows.lock');
    show.bill.locked = true;
    show.bill.lockedDay = typeof day === 'number' ? day : today(state);
    if (!show.bill.billing || !show.bill.billing.length) show.bill.billing = defaultBilling(state, show);
    retime(show);
    /* a flyer made with TBA gets the bands written in once the bill is full (the copies already up still say TBA) */
    if (show.promo && show.promo.flyer && show.promo.flyer.tba && show.flyer && SB.Jobs && typeof SB.Jobs.flyerSpec === 'function') {
      try { show.flyer.spec = SB.Jobs.flyerSpec(state, show.id); show.promo.flyer.tba = false; show.promo.flyer.filledDay = show.bill.lockedDay; } catch (e) { /* the old flyer stands */ }
    }
  }

  function onConfirmed(state, showId, day) {
    var show = getShow(state, showId, 'Shows.onConfirmed'), records = [], text;
    if (show.status === 'PLAYED' || show.status === 'CANCELLED') return records;
    day = typeof day === 'number' ? day : today(state);
    show.status = 'CONFIRMED';
    show.confirmedDay = day;
    show.hold = null;
    if (!state.flags) state.flags = {};
    if (!state.flags.sawConfirmLine) {
      /* SPEC?: state.flags belongs to Effects; the one-time confirm line is the only flag written here */
      state.flags.sawConfirmLine = true;
      text = SB.text.has('legacy.opening.confirmLine') ? SB.text.line('legacy.opening.confirmLine', {}, null) : '';
      records.push({ t: 'HOLD', day: day, half: null, showId: show.id, text: SB.text.off ? '' : text,
                     roomId: show.roomId, night: show.day, change: 'CONFIRMED' });
    }
    ensure(state, show);
    return records;
  }

  /* ------------------------------------------------------------------ */
  /* move and cancel                                                     */
  /* ------------------------------------------------------------------ */

  /* one phone message from the room about the player's show; its card opens from the message */
  function notice(state, show, key) {
    var room = roomOf(state, show), t;
    if (!SB.Mail || !SB.Mail.post || !SB.text.has('jobs.notice.' + key)) return;
    t = SB.text.label('jobs.notice.' + key, { room: room ? room.name : 'The room', date: SB.time.fmt(show.day, 'dow3') + ' ' + SB.time.fmt(show.day, 'md') });
    SB.Mail.post(state, { kind: 'ROOM', fromId: room && room.ownerId || null, fromName: room ? room.name : '', subject: '', body: t, needs: false, refs: { showId: show.id } });
  }

  function move(state, showId, to) {
    var show = getShow(state, showId, 'Shows.move'), room, hold, records = [], wasConfirmed, oldRoom, r, scale;
    if (over(state)) return no('OVER');
    if (!live(show)) return no('LOCKED');
    to = to || {};
    var roomId = to.roomId || show.roomId, day = to.day == null ? show.day : to.day, slot = to.slot || show.slot;
    if (typeof day !== 'number' || day < today(state)) return no('INVALID');
    if (slot && !E.SLOT[slot]) return no('INVALID');
    room = roomId && state.rooms ? state.rooms[roomId] : null;
    if (roomId && !room && !(SB.Rooms && SB.Rooms.get(state, roomId))) SB.fail('Shows.move', 'unknown room "' + roomId + '"');
    hold = to.hold || (roomId ? playerHold(state, roomId, day, show.id) : null);
    var same = roomId === show.roomId && day === show.day, oldDay = show.day;
    if (day !== show.day) {
      /* a confirmed band already playing another show that night cannot come along */
      var oldStatus = show.status, clash = null;
      show.status = 'CANCELLED';          // so this show's own slots do not count against the new night
      try {
        show.bill.slots.forEach(function (s) {
          if (!clash && s.confirmed && SB.Bands && SB.Bands.isFree && !SB.Bands.isFree(state, s.bandId, day)) clash = s;
        });
      } finally { show.status = oldStatus; }
      if (clash) {
        var b = SB.Bands.get ? SB.Bands.get(state, clash.bandId) : null;
        return U.no('BUSY', ((b && b.name) || 'A band') + ' is already booked that night.');
      }
    }
    if (!hold && !same) return U.no('NEEDS', SB.text.label('refuse.NEEDS'));
    wasConfirmed = show.status === 'CONFIRMED';
    if (wasConfirmed && !same) {
      /* a new hold and confirm; printed flyers are wrong; bands and the room take it as a far cancellation */
      oldRoom = show.roomId;
      if (oldRoom && SB.Rooms && SB.Rooms.release) SB.Rooms.release(state, show.id);
      Object.keys(show.promo.runs || {}).forEach(function (k) { show.promo.runs[k].effect = U.round((show.promo.runs[k].effect || 1) * 0.5, 3); });
      scale = scaleFor('CANCELLED', C.CANCEL.far.trust);
      show.bill.slots.forEach(function (s) { if (s.confirmed) records.push(trustRecord(state, s.bandId, 'CANCELLED', show.id, scale)); });
      if (oldRoom && SB.Rooms && SB.Rooms.adjustRel) records.push(SB.Rooms.adjustRel(state, oldRoom, C.OWNER.cancel[1], 'CANCELLED'));
      if (SB.Territory && SB.Territory.adjustWord) records.push(SB.Territory.adjustWord(state, C.CANCEL.far.word, 'MOVED'));
      show.status = 'DRAFT';
      show.confirmedDay = null;
    }
    show.roomId = roomId || null;
    show.zoneId = room && room.zoneId ? room.zoneId : show.zoneId;
    show.day = day;
    if (slot !== show.slot) {
      show.slot = slot;
      show.bill.doors = slot === 'MATINEE' ? DOORS_MATINEE : DOORS_EVENING;
      retime(show);
    }
    if (hold) show.hold = { rank: hold.rank || 1, expires: hold.expires == null ? null : hold.expires };
    if (room && C.CHANNELS.ADDRESS.kinds.indexOf(room.kind) >= 0) { if (show.door.address == null) show.door.address = C.USUAL.address; }
    else if (room) show.door.address = null;
    if (room && room.ages && room.ages.indexOf(show.door.ages) < 0 && !(show.door.ages === 'ALL' && show.slot === 'MATINEE' && room.matinee)) show.door.ages = room.ages[0];
    ensure(state, show);
    r = log(state, records);
    if (day !== oldDay && !to.quiet) notice(state, show, 'moved');
    return U.yes({ records: r });
  }

  function cancel(state, showId, why) {
    var show = getShow(state, showId, 'Shows.cancel'), out, tier, f, records = [], room, k, a, scaleT, scaleL, affected = [];
    if (over(state)) return no('OVER');
    if (!live(show)) return no('ALREADY');
    why = why || 'PLAYER';
    if (!E.CANCEL[why]) SB.fail('Shows.cancel', 'unknown cancel reason "' + why + '"');
    out = show.day - today(state);
    tier = out >= C.CANCEL.far.days ? C.CANCEL.far : (out >= C.CANCEL.mid.days ? C.CANCEL.mid : C.CANCEL.near);
    /* SPEC?: costs are a third for RESPECTED and STORM; a band or a room that cancels is not the player's doing, so
     * BAND and ROOM carry no trust, word or regulars cost (stress still applies) */
    f = (why === 'RESPECTED' || why === 'STORM') ? C.CANCEL.respected : (why === 'BAND' || why === 'ROOM' ? 0 : 1);
    /* SPEC?: 2.3 says a draft costs nothing to make, and Config.CANCEL prices a cancellation by days out alone. A draft
     * nobody was told about (not confirmed, no band agreed, never announced) is an idea put down, not a show
     * cancelled: it costs no trust, word, regulars or stress. A hold it had is let go by Rooms.release, on that rule's terms. */
    var committed = show.status === 'CONFIRMED' || show.bill.slots.some(function (s) { return s.confirmed; }) ||
                    (show.promo && show.promo.announce != null);
    if (!committed) f = 0;
    room = roomOf(state, show);
    /* who this reaches, so the player can be shown the cost and tell them (fix list 2.13) */
    affected = show.bill.slots.filter(function (s) { return s.confirmed && bandOf(state, s.bandId) && !bandOf(state, s.bandId).isPlayer; })
      .map(function (s) { return { bandId: s.bandId, name: bandOf(state, s.bandId).name, role: s.role }; });
    /* pending asks go away without a charge */
    if (state.asks) for (k in state.asks) {
      a = state.asks[k];
      if (a.showId === show.id && (a.status === 'QUEUED' || a.status === 'SENT') && SB.Mail && SB.Mail.withdraw) SB.Mail.withdraw(state, a.id, true);
    }
    if (f > 0) {
      scaleT = scaleFor('CANCELLED', tier.trust * f);
      scaleL = scaleFor('CANCELLED', (tier.locals == null ? tier.trust : tier.locals) * f);
      show.bill.slots.forEach(function (s) {
        if (s.confirmed) records.push(trustRecord(state, s.bandId, 'CANCELLED', show.id, s.role === 'TOURING' ? scaleT : scaleL));
      });
      if (room && tier.room && SB.Rooms && SB.Rooms.adjustRel) records.push(SB.Rooms.adjustRel(state, room.id, Math.round(tier.room * f), 'CANCELLED'));
      if (tier.word && SB.Territory && SB.Territory.adjustWord) records.push(SB.Territory.adjustWord(state, tier.word * f, 'CANCELLED'));
      if (tier.regulars && SB.Crowd && SB.Crowd.loseRegulars) SB.Crowd.loseRegulars(state, Math.abs(tier.regulars) * f, null, 'CANCELLED');
    }
    if (why === 'BAND' || why === 'ROOM' || why === 'STORM') show.bill.slots.forEach(function (s) { giveBackUpfront(state, show, s); });
    if (committed && SB.Stress && SB.Stress.add) SB.Stress.add(state, C.CANCEL.stress, 'CANCELLED');
    if (SB.Rooms && SB.Rooms.release) SB.Rooms.release(state, show.id);   // any hold, even one the show never picked up (a yes for a night it had moved off)
    show.status = 'CANCELLED';
    show.cancelled = { day: today(state), why: why, affected: affected, room: room ? room.name : '', told: false, costs: f > 0, word: f > 0 && tier.word ? Math.round(tier.word * f) : 0 };
    show.hold = null;
    ensure(state, show);
    records = log(state, records);
    if (why === 'ROOM') notice(state, show, 'roomClosed');
    return U.yes({ records: records });
  }

  /* "Tell everyone it's off": a text to each band that was booked, tonight, in the player's own words. They answer at once. */
  function tellOff(state, showId) {
    var show = getShow(state, showId, 'Shows.tellOff'), c = show.cancelled, r, records = [], day = today(state);
    if (over(state)) return no('OVER');
    if (show.status !== 'CANCELLED' || !c) return no('INVALID');
    if (c.told) return no('ALREADY');
    if (SB.Week && SB.Week.spend) {
      r = SB.Week.spend(state, C.MAIL.hours);
      if (r && r.ok === false) return r;
      if (r && r.records) records = records.concat(r.records);
    }
    (c.affected || []).forEach(function (a) {
      var b = bandOf(state, a.bandId), line = SB.Bands && SB.Bands.cancelLine ? SB.Bands.cancelLine(state, a.bandId, showId) : '';
      if (!b || !line || !SB.Mail || !SB.Mail.post) return;
      SB.Mail.post(state, { kind: 'BAND', fromId: b.contactId || null, fromName: b.name, subject: SB.time.fmt(show.day, 'dow') + ' the ' + SB.text.ordinal(SB.time.date(show.day).d), body: line, day: day,
                            refs: { showId: show.id, bandId: b.id } });
    });
    c.told = true; c.toldDay = day;
    return U.yes({ records: log(state, records) });
  }

  return {
    create: create, get: get, list: list, view: view, setBill: setBill, setBilling: setBilling, setDoor: setDoor,
    setLabel: setLabel, setDeal: setDeal, setCrew: setCrew, setInsurance: setInsurance, addBand: addBand, addOwnBand: addOwnBand, putBack: putBack, setHouseRules: setHouseRules, dropBand: dropBand, lock: lock,
    onConfirmed: onConfirmed, move: move, cancel: cancel, tellOff: tellOff, notice: notice,
    /* internal outside the manifest (see the header) */
    assignCrew: assignCrew, billing: function (state, showId) { return billing(state, getShow(state, showId, 'Shows.billing')); }
  };
});
