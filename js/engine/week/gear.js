/* Scene Booker — engine/week/gear.js
 * SB.Gear: things the booker buys once and keeps (Config.GEAR). Each one changes a number a show night already uses:
 * the sound where the booker brings the PA, what heat and rain cost, how often door money walks off, what a print
 * run costs, what a band on the floor costs the booker. Bought from the cash box (show
 * money) only, never from the account and never on the overdraft (B6: with bills off there is one pot).
 *
 *   list(state)        -> [{ id, label, blurb, cost, owned, ok, code, why, have, left, goal }]   in Config.GEAR.ORDER
 *   goal(state)        -> { id, label, cost, have, left, pct, ready, picked } | null   the piece the box saves for
 *   setGoal(state, id) -> Result (INVALID, ALREADY)      toward(state, showId) -> { made, box, goal }
 *   has(state, id)     -> boolean
 *   buy(state, id)     -> Result & { records, text, cost }
 *   spent(state)       -> dollars spent on gear so far
 * Read by the engine (each returns the plain Config value when the piece is not owned):
 *   pa(state, room, pa)       the room's PA, raised to the booker's own where the booker brings the sound
 *   soundAdd(state, room)     added to the night's sound there
 *   heatMul(state), heatQ(state), rainOutMul(state), theftMul(state), printMul(state), houseguest(state)
 *
 * None of it is in Par: the town expects a usual booker's night, so good gear is a way to beat it.
 * State: state.gear = { owned: { ID: day bought }, goal: id the player picked | null }; made on the first purchase, so an old save needs nothing.
 */
SB.module('Gear', function (SB) {
  'use strict';
  var E = SB.Enums, C = SB.Config, U = SB.util;

  function cfg(id) { return C.GEAR && C.GEAR[id] && typeof C.GEAR[id] === 'object' && typeof C.GEAR[id].cost === 'number' ? C.GEAR[id] : null; }
  function owned(state) { return (state && state.gear && state.gear.owned) || null; }
  function has(state, id) { var o = owned(state); return !!(o && o[id] !== undefined && o[id] !== null); }
  function today(state) { return state.clock && typeof state.clock.day === 'number' ? state.clock.day : 0; }
  function L(k, slots, fb) { return SB.text.has('strings.' + k) ? SB.text.label(k, slots || {}) : (fb || ''); }
  function no(code, why) { return U.no(code, why || L('refuse.' + code, {}, code)); }
  function price(state, n) {
    var p = null, k;
    try { p = SB.Cities.pack(state); } catch (e) { p = null; }
    k = p && p.money && typeof p.money.priceIndex === 'number' ? p.money.priceIndex : 1;
    return Math.round(n * k);
  }
  /* B6: gear is bought from the cash box (show money) only, never the account and never on the overdraft. With bills off there is one pot
   * and the box is everything. */
  function onHand(state) {
    var m = state.money || {};
    if (!(state.settings && state.settings.bills)) return Math.max(0, m.fund || 0) + Math.max(0, m.bank || 0);
    return Math.max(0, m.fund || 0);
  }

  function check(state, id) {
    var c = cfg(id);
    if (!c) return no(E.REFUSE.INVALID);
    if (state.clock && state.clock.phase === E.PHASE.OVER) return no(E.REFUSE.OVER);
    if (has(state, id)) return no(E.REFUSE.ALREADY, L('gear.have', {}, 'You already have this.'));
    if (price(state, c.cost) > onHand(state)) return no(E.REFUSE.NO_MONEY, L('gear.shortBox', { amount: SB.text.money(price(state, c.cost) - onHand(state)) }, 'The cash box is ' + SB.text.money(price(state, c.cost) - onHand(state)) + ' short. Gear comes out of show money.'));
    return null;
  }

  function view(state, id) {
    var c = cfg(id), r = check(state, id);
    var cost = price(state, c.cost), have = Math.min(cost, onHand(state)), g = goalId(state);
    return { id: id, label: L('gear.' + id + '.label', {}, id), blurb: L('gear.' + id + '.blurb', {}, ''), cost: cost,
             owned: has(state, id), ok: !r, code: r ? r.code : null, why: r ? r.why : '', have: have, left: cost - have, goal: g === id };
  }

  /* the piece the box is saving for: the player's pick while it is not owned, else the cheapest piece not owned (the earlier one in the list on a tie) */
  function goalId(state) {
    var pick = state && state.gear && state.gear.goal, ids = (C.GEAR.ORDER || []).filter(cfg), best = null, i;
    if (pick && cfg(pick) && !has(state, pick)) return pick;
    for (i = 0; i < ids.length; i++) if (!has(state, ids[i]) && (best === null || price(state, cfg(ids[i]).cost) < price(state, cfg(best).cost))) best = ids[i];
    return best;
  }
  /* goal(state) -> { id, label, cost, have, left, pct, ready, picked } | null (null when everything is owned). have is the box, capped at the cost. */
  function goal(state) {
    var id = goalId(state), cost, have;
    if (!id) return null;
    cost = price(state, cfg(id).cost); have = Math.min(cost, onHand(state));
    return { id: id, label: L('gear.' + id + '.label', {}, id), cost: cost, have: have, left: cost - have, pct: cost > 0 ? Math.round(have / cost * 100) : 100,
             ready: onHand(state) >= cost, picked: !!(state.gear && state.gear.goal === id) };
  }
  /* setGoal(state, id) -> Result: SAVE FOR THIS on the money page */
  function setGoal(state, id) {
    if (!cfg(id)) return no(E.REFUSE.INVALID);
    if (has(state, id)) return no(E.REFUSE.ALREADY, L('gear.have', {}, 'You already have this.'));
    if (!state.gear || typeof state.gear !== 'object') state.gear = { owned: {} };
    if (!state.gear.owned) state.gear.owned = {};
    state.gear.goal = id;
    return U.yes({ goal: id });
  }
  /* toward(state, showId) -> { made, box, goal }: what that show made the player, what is in the box now, and the piece it is saving for */
  function toward(state, showId) {
    var r = null;
    try { r = SB.Night && SB.Night.receipt ? SB.Night.receipt(state, showId) : null; } catch (e) { r = null; }
    return { made: r && typeof r.made === 'number' ? r.made : null, box: Math.max(0, (state.money && state.money.fund) || 0), goal: goal(state) };
  }
  function list(state) { return (C.GEAR.ORDER || []).filter(cfg).map(function (id) { return view(state, id); }); }

  function buy(state, id) {
    var r = check(state, id), c, cost, s, label, text, rec;
    if (r) return r;
    c = cfg(id); cost = price(state, c.cost); label = L('gear.' + id + '.label', {}, id);
    s = SB.Money.spend(state, cost, 'GEAR', label, {});
    if (!s || s.ok === false) return s;
    if (!state.gear || typeof state.gear !== 'object') state.gear = { owned: {} };
    if (!state.gear.owned) state.gear.owned = {};
    state.gear.owned[id] = today(state);
    if (state.gear.goal === id) state.gear.goal = null;
    text = L('gear.' + id + '.bought', {}, '') || L('gear.bought', { what: label, amount: SB.text.money(cost) }, '');
    rec = { t: E.REC.MONEY, day: today(state), half: 'NIGHT', showId: null, text: text, amount: -cost, cat: 'GEAR', pot: s.from || 'FUND' };
    if (SB.Week && SB.Week.log) SB.Week.log(state, [rec]);
    return U.yes({ records: [rec], text: text, cost: cost });
  }

  function spent(state) {
    var led = (state.money && state.money.ledger) || [], i, t = 0;
    for (i = 0; i < led.length; i++) if (led[i].cat === 'GEAR') t -= led[i].amount;
    return t;
  }

  /* ---- read by the show model, the night and the money ---- */
  function own(room) { return !!(room && (C.GEAR.ownKinds || []).indexOf(room.kind) >= 0); }
  function pa(state, room, v) { return has(state, 'PA') && own(room) ? Math.max(v, C.GEAR.PA.pa) : v; }
  function soundAdd(state, room) {
    if (!own(room)) return 0;
    return (has(state, 'MICS') ? C.GEAR.MICS.soundAdd : 0) + (has(state, 'MONITOR') ? C.GEAR.MONITOR.soundAdd : 0);
  }
  function heatMul(state) { return has(state, 'FANS') ? C.GEAR.FANS.heat : C.WEATHER.HEAT_NO_AC; }
  function heatQ(state) { return has(state, 'FANS') ? C.GEAR.FANS.heatQ : C.WEATHER.HEAT_Q; }
  function rainOutMul(state) { return has(state, 'TENT') ? C.GEAR.TENT.rainOut : C.WEATHER.RAIN_OUT; }
  function theftMul(state) { return has(state, 'CASH_BOX') ? C.GEAR.CASH_BOX.theftP : 1; }
  function printMul(state) { return has(state, 'PRINTER') ? C.GEAR.PRINTER.print : 1; }
  function houseguest(state) { return has(state, 'MATTRESS') ? C.GEAR.MATTRESS.houseguest : 1; }

  return { list: list, has: has, buy: buy, spent: spent, goal: goal, setGoal: setGoal, toward: toward, pa: pa, soundAdd: soundAdd, heatMul: heatMul, heatQ: heatQ,
           rainOutMul: rainOutMul, theftMul: theftMul, printMul: printMul, houseguest: houseguest };
});
