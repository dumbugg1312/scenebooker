/* Scene Booker — ui/screens/rooms.js
 * The rooms screens (`rooms`, `room`) are retired as places to go (design/spec/15-show-flow.md section 14.2): rooms are
 * looked into on the phone and read in the notebook. What is left here is the words of a room's card, which the
 * notebook's loose room page uses: SB.UI.roomFacts(card) (the facts of a night there, one plain sentence each) and
 * SB.UI.roomHow(card) (what stands between the player and a night there). Reads only the card it is given.
 */
(function (SB) {
  'use strict';
  SB.Content.ui.rooms = {
    facts: {
      title: 'What a night here is like',
      fits: 'Fits about {n}.',
      curfew: 'Music off by {t}.',
      host: '{host} runs it and {feel}.',
      hostNo: 'Run by {host}.',
      parkingStreet: 'Park on the street.',
      neighborClose: 'The neighbors are close, so keep it quiet.',
      paNone: 'No PA here. Your sound person brings one.',
      paSmall: 'A small house PA that handles vocals and not much else.',
      paReal: 'A real house PA.',
      paSound: 'A sound person comes with the room, {fee}.',
      ages: 'Who can come: {ages}.',
      noDrinks: 'No drinking in the street.',
      barDrinks: 'There is a bar, so IDs get checked at the door.'
    },
    feel: { SOUR: 'is sore at you', STRANGER: 'does not know you yet', WORKING: 'knows you a little', TRUSTED: 'trusts you', ALLY: 'would do anything for you' },
    how: {
      title: 'HOW TO GET A NIGHT HERE',
      KNOW: 'Get to know the owner first. Dropping by in person is how, and an evening out at a show of theirs helps.',
      VOUCH: 'Someone they know has to vouch for you, or you have to play two good shows here.',
      WEEKNIGHTS: 'They give weeknights to people they have worked with a few times.',
      WEEKENDS: 'Weekends come after a good run of weeknights.',
      done: 'You can ask for a night here.',
      closed: 'This room has closed.',
      ladderLine: '{name}: {step}'
    }
  };

  function L(key, ctx) { return SB.text.label('ui.rooms.' + key, ctx); }
  function num(v) { return typeof v === 'number' && isFinite(v); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function money(n) { return SB.text.money ? SB.text.money(n || 0) : '$' + Math.round(n || 0); }
  function agesText(list) { return (list || []).map(function (a) { return SB.text.label('ages.' + a); }).join(', '); }
  /* the facts of a night at this room, one plain sentence each (card.facts from Rooms.card) */
  function roomFacts(card) {
    var x = card && card.facts, out = [], stage, l = function (k, c) { return L('facts.' + k, c); };
    if (!x) return out;
    out.push(l('fits', { n: card.capRange && card.capRange.text ? card.capRange.text : x.cap }));
    if (num(x.curfew)) out.push(l('curfew', { t: SB.time.clock(x.curfew) }));
    /* a host you have never worked with is a stranger, not somebody sore at you */
    stage = card.ownerStage === 'SOUR' && !(card.yours && card.yours.shows > 0) ? 'STRANGER' : card.ownerStage;
    if (x.host) out.push(stage && L('feel.' + stage) ? l('host', { host: x.host, feel: L('feel.' + stage) }) : l('hostNo', { host: x.host }));
    if (x.parking) out.push(x.parking === 'street' ? l('parkingStreet') : x.parking);
    if (x.neighbor) out.push(x.neighbor === 'close' ? l('neighborClose') : x.neighbor);
    out.push(x.pa === 'HOUSE_SOUND' ? l('paSound', { fee: money(x.soundFee) }) : l(x.pa === 'REAL' ? 'paReal' : (x.pa === 'SMALL' ? 'paSmall' : 'paNone')));
    out.push(l('ages', { ages: agesText(x.ages) }));
    out.push(x.drinks ? l('barDrinks') : (x.house ? l('noDrinks') : ''));
    return out.filter(Boolean);
  }
  /* what stands between the player and a night here, as sentences (card.howIn from Rooms.card) */
  function roomHow(card) {
    var hw = card && card.howIn, out = [];
    if (!hw) return out;
    if (hw.closed) return [L('how.closed')];
    hw.steps.forEach(function (st) { if (!st.met) out.push(safe(function () { return SB.text.has('strings.ui.rooms.how.' + st.k) ? L('how.' + st.k) : ''; }, '') || st.text || ''); });
    return out.filter(Boolean);
  }
  SB.UI.roomFacts = roomFacts;
  SB.UI.roomHow = roomHow;
})(SB);
