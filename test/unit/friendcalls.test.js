'use strict';
// friendcalls.test — the friend's three calls on the guided first show (bigger moves B4; design/playtest/round4/bigger/
// build-calls.md, "B4. The friend"):
//   * who closes, who opens and sound each have two options and the friend's opinion (SB.Tutorial.calls), named when the
//     show is booked; either option works, and all four bands are rigged to say yes;
//   * in about half of new games one opinion is the slightly weaker option, never two, and only by a gap inside
//     SB.Tutorial.FRIEND_OFF; every other opinion is the better option by the game's own crowd guess;
//   * drafting and asking either option of each call goes past DRAFT and ASKS; the house PA finishes the sound stage;
//   * nothing shows the answer before the show is played; afterwards SB.Ratings.build(...).calls names each call in a
//     sentence with the friend's name in it;
//   * a save with no t.calls walks as before, and the same seed gives the same picks.
const H = require('../helpers.js');

module.exports = function (t) {
  if (!H.needs(t, ['Game', 'Week', 'Tutorial', 'Chapters', 'Mail', 'Jobs', 'Rooms', 'Bands', 'Shows', 'Forecast', 'Night'], 'the friend\'s calls')) return;
  const L2 = require('../bots/lib.js');
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const KEYS = ['CLOSER', 'OPENER', 'SOUND'];
  const copy = x => JSON.parse(JSON.stringify(x));
  /* a slot counts as two words (a band with two names), as in story.test */
  const budget = x => String(x).replace(/\{[^}]+\}/g, 'Aa Bb').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  const words = x => String(x).split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;

  /* ---- driving a guided game through the engine, as the screens do ---- */
  function driver(s) {
    const tell = (ev, d) => SB.Tutorial.notify(s, ev || 'STEP', d), cur = () => SB.Tutorial.current(s);
    const evening = () => {
      for (let g = 0; g < 80; g++) {
        const st = s.clock.stop;
        if (st && st.kind === 'DECISION') { SB.Week.decide(s, st.decision.id, st.decision.options.filter(o => o.enabled !== false)[0].id); continue; }
        if (st && ['EVENING', 'END_OF_WEEK', 'SHOW_NIGHT', 'SETTLE'].indexOf(st.kind) >= 0) return st;
        SB.Week.step(s);
      }
      return null;
    };
    const weekTurn = () => {
      SB.Week.close(s);
      let n = SB.Week.nextWeek(s);
      if (n && n.ok === false && n.code === 'BILLS_FIRST') { const b = SB.Money.billsView(s); SB.Week.payBills(s, { pay: b ? b.lines.map(l => l.k) : [], late: [], ladder: [] }); n = SB.Week.nextWeek(s); }
    };
    const night = () => { if (s.clock.stop && s.clock.stop.kind === 'END_OF_WEEK') weekTurn(); else SB.Week.endNight(s); evening(); tell(); };
    return { tell, cur, evening, night };
  }
  /* a new guided game walked to the notebook: the band looked into, the room taken, the band told */
  function toDraft(s) {
    const { tell, cur, evening, night } = driver(s);
    evening(); tell('TIME'); tell('TIME');
    const T = s.story.tutorial, q = s.requests[T.requestId];
    const msg = s.mail.messages.find(m => m.refs && m.refs.requestId === q.id);
    SB.Mail.markRead(s, msg.id); tell();
    for (const k of ['LISTEN', 'PAGE', 'AROUND']) { SB.Vet.run(s, q.bandId, k, { requestId: q.id }); tell(); }
    for (let g = 0; g < 4 && cur().step === 'VET'; g++) night();
    SB.Rooms.askDates(s, cur().roomId, { requestId: q.id }); tell();
    for (let g = 0; g < 4 && cur().stage !== 'TAKE'; g++) night();
    SB.Rooms.take(s, cur().roomId, cur().showId, cur().day); tell();
    SB.Mail.tellBand(s, q.id); tell();
    return cur();
  }
  const guided = seed => { const s = H.newGame(SB, { seed: seed }); toDraft(s); return s; };
  const askBand = (s, sid, id, slot) => { const f = SB.Bands.fee(s, id, sid) || { pay: 'FREE', amount: 0 }; return SB.Mail.ask(s, 'BAND_PLAY', id, { showId: sid, pay: f.pay || 'FREE', fee: f.amount || 0, wantSlot: slot }); };
  /* draft the three, ask whoever the stage points at, and sort out sound: pick = { closer, kids, sound: personId | 'player' | null }
     -> { stages: [the ASKS stages met], sound: the SOUND stage as it was said } */
  function book(s, pick) {
    const { tell, cur, night } = driver(s), sid = cur().showId, ca = SB.Tutorial.cast(s), out = { stages: [], sound: null, wrong: null };
    SB.Card.setDraft(s, sid, { order: [pick.kids, ca.touring, pick.closer] }); tell();
    out.afterDraft = cur().step; out.wrong = cur().wrong;
    for (let g = 0; g < 6 && cur().step === 'ASKS' && cur().stage !== 'WAIT'; g++) {
      const c = cur();
      out.stages.push({ stage: c.stage, bandId: c.bandId, two: c.two, alt: c.alt });
      if (c.stage === 'SOUND') {
        out.sound = c;
        if (pick.sound === 'player') SB.Shows.setCrew(s, sid, 'sound', 'player');
        else if (pick.sound) SB.Mail.ask(s, 'CREW', pick.sound, { showId: sid, role: 'sound', pay: { kind: 'CASH', amount: (s.people[pick.sound] && s.people[pick.sound].rate) || 0 } });
        else break;                                           // nobody on sound: the bands are enough to go on
      } else askBand(s, sid, c.bandId, c.slot || 'MIDDLE');
      tell();
    }
    out.afterAsks = cur().step + ':' + cur().stage;
    for (let g = 0; g < 5 && cur().step === 'ASKS'; g++) night();
    out.step = cur().step;
    return out;
  }
  /* from the flyer to the paid envelope */
  function play(s) {
    const { tell, cur, evening, night } = driver(s), sid = cur().showId;
    SB.Jobs.setFlyer(s, sid, { template: 'x' }); tell();
    SB.Week.doNow(s, cur().jobId, {}); tell();
    for (let g = 0; g < 12 && cur().step === 'WORD'; g++) {
      const c = cur();
      if (c.stage === 'PICK') tell('WORD_OUT');
      else if (c.stage === 'FIRST' || c.stage === 'MORE') { SB.Week.doNow(s, c.jobId, {}); tell(); }
      else if (c.stage === 'FOR_YOU') tell('FOR_YOU');
      else night();
    }
    for (let g = 0; g < 30 && (cur().step === 'WAIT' || (cur().step === 'DOOR' && cur().stage === 'PLAY')); g++) {
      const c = cur();
      if (c.stage === 'JOBS') { SB.Week.doNow(s, c.jobId, {}); tell(); } else night();
    }
    for (let g = 0; g < 4 && !(s.clock.stop && s.clock.stop.kind === 'SHOW_NIGHT'); g++) { SB.Week.endNight(s); evening(); }
    const early = copy(SB.Tutorial.calls(s));                // the night of the show, before it is played
    let step = SB.Night.begin(s, sid), guard = 0; tell();
    while (step && step.stop && step.stop.kind === 'DECISION' && guard++ < 12) { const d = step.stop.decision; step = SB.Night.next(s, sid, { decisionId: d.id, optionId: L2.firstEnabled(d) }); }
    tell();
    const sv = SB.Night.settleView(s, sid) || {}, pay = {};
    (sv.rows || []).forEach(r => { pay[r.id] = r.pay; });
    SB.Night.settle(s, sid, { pay: pay }); tell('SETTLE');
    return { sid, early };
  }

  /* ---------------- forty guided games ---------------- */
  const N = 40, games = [];
  let three = null;                                          // the first seed with all three calls, for the walks below
  H.section(t, 'two options and an opinion, over forty games', () => {
    const bad = { count: [], shape: [], early: [], rig: [], gap: [], honest: [], line: [], two: [] };
    let off = 0; const offBy = {}, sizes = {};
    for (let i = 0; i < N; i++) {
      const seed = 'friend-' + i, s = guided(seed), T = s.story.tutorial, K = T.calls || {}, list = SB.Tutorial.calls(s), c = SB.Tutorial.current(s);
      const sid = c.showId, ca = SB.Tutorial.cast(s);
      games.push({ seed: seed, n: list.length, off: K.off || null });
      sizes[list.length] = (sizes[list.length] || 0) + 1;
      if (list.length === 3 && !three) three = seed;
      if (!(list.length >= 1 && list.length <= 3)) bad.count.push(seed + ' ' + list.length);
      list.forEach((x, n) => {
        if (KEYS.indexOf(x.k) < 0 || (n && KEYS.indexOf(x.k) <= KEYS.indexOf(list[n - 1].k)) || !x.says.id || !x.other.id || x.says.id === x.other.id || !x.says.name || !x.other.name) bad.shape.push(seed + ' ' + JSON.stringify(x));
        if (x.off !== null || x.gap !== null || x.took !== null) bad.early.push(seed + ' ' + x.k);
      });
      /* the four bands: all different, none the touring band, every one rigged to say yes and known already */
      const four = [];
      ['CLOSER', 'OPENER'].forEach(k => { if (K[k]) four.push(K[k].a, K[k].b); });
      if (four.some((id, n) => four.indexOf(id) !== n || id === ca.touring)) bad.shape.push(seed + ' bands ' + four.join(' '));
      four.forEach(id => {
        const r = SB.Tutorial.rig(s, { kind: 'BAND_PLAY', toId: id, showId: sid });
        if (!(r && r.will === 'YES') || !SB.Vet.isVetted(s, id) || !SB.Bands.inStack(s, id) || (s.bands[id].hid && s.bands[id].hid.bad)) bad.rig.push(seed + ' ' + id);
      });
      if (four.concat([ca.touring]).some(id => SB.Tutorial.named(s).indexOf(id) < 0)) bad.shape.push(seed + ' named() misses a band');
      if (K.CLOSER && (K.CLOSER.a !== ca.closer)) bad.shape.push(seed + ' closer a is not the cast\'s own');
      if (K.OPENER && (K.OPENER.a !== ca.kids)) bad.shape.push(seed + ' opener a is not the cast\'s own');
      if (K.SOUND && (K.SOUND.a !== ca.sound || K.SOUND.b !== 'HOUSE_PA')) bad.shape.push(seed + ' sound');
      /* one call off at most, and its gap is small by rule */
      if (K.off) {
        off++; offBy[K.off] = (offBy[K.off] || 0) + 1;
        const rng = K.off === 'SOUND' ? SB.Tutorial.FRIEND_OFF.money : SB.Tutorial.FRIEND_OFF.heads, g = K[K.off] && K[K.off].gap;
        if (!(typeof g === 'number' && g >= rng[0] && g <= rng[1])) bad.gap.push(seed + ' ' + K.off + ' ' + g);
      }
      /* honest: by the game's own crowd guess the friend's band is the better one, except on the call that is off */
      const mid = ids => { const r = SB.Forecast.breakEven(s, sid, { bill: ids }); return (r.lo + r.hi) / 2; };
      [['CLOSER', b => [ca.kids, ca.touring, b]], ['OPENER', b => [b, ca.touring, ca.closer]]].forEach(([k, bill]) => {
        if (!K[k]) return;
        const said = mid(bill(K[k][K[k].says])), other = mid(bill(K[k][K[k].says === 'a' ? 'b' : 'a']));
        if (K.off === k ? !(said < other) : !(said >= other)) bad.honest.push(seed + ' ' + k + ' said ' + said + ' other ' + other + ' off ' + K.off);
        if (Math.abs(Math.abs(said - other) - K[k].gap) > 0.06) bad.honest.push(seed + ' ' + k + ' gap ' + K[k].gap + ' is not ' + Math.abs(said - other));
      });
      /* the friend's line at the notebook names both bands of the first call, as an opinion */
      const first = K.OPENER ? list.filter(x => x.k === 'OPENER')[0] : null;
      if (first) {
        if (c.step !== 'DRAFT' || c.stage !== 'DRAFT' || c.two !== 'OPEN' || c.bandId !== first.says.id || c.alt !== first.other.id) bad.two.push(seed + ' ' + c.step + ':' + c.stage + ' ' + c.two);
        if (!c.more || c.more.indexOf(first.says.name) < 0 || c.more.indexOf(first.other.name) < 0 || !/I'd/.test(c.more) || /\{|\}|undefined/.test(c.more)) bad.line.push(seed + ' "' + c.more + '"');
      } else if (c.two !== null || c.alt !== null) bad.two.push(seed + ' a two-option line with no call');
    }
    t.eq(bad.count, [], 'every game has one to three calls');
    t.eq(bad.shape, [], 'each call has two named options, a is the cast\'s own pick, and the four bands are four different locals');
    t.eq(bad.early, [], 'off, gap and took are null before the show: nothing shows the answer early');
    t.eq(bad.rig, [], 'every one of the four bands is rigged to say yes, is known, is in the stack and carries no bad news');
    t.ok(off >= N / 4 && off <= N * 0.6, 'between a quarter and 60% of the games have one call off (' + off + ' of ' + N + ': ' + JSON.stringify(offBy) + ')');
    t.eq(bad.gap, [], 'every off call\'s gap is inside FRIEND_OFF (2 to 8 people, $10 to $40 on sound)');
    t.eq(bad.honest, [], 'the friend\'s band is the better one by the crowd guess, except on the one call that is off, and the gap is the true gap');
    t.eq(bad.two, [], 'at the notebook the stage points at the friend\'s pick and carries the other option');
    t.eq(bad.line, [], 'and its line names both bands as an opinion, with no hole in it');
    t.ok(!!three, 'a game with all three calls is among them (' + JSON.stringify(sizes) + ')');
    t.note(off + ' of ' + N + ' games have a call off ' + JSON.stringify(offBy) + '; calls per game ' + JSON.stringify(sizes));
  });

  H.section(t, 'the same seed gives the same picks', () => {
    ['friend-0', 'friend-3', 'friend-7'].forEach(seed => {
      const a = guided(seed), b = guided(seed);
      t.eq(JSON.stringify(a.story.tutorial.calls), JSON.stringify(b.story.tutorial.calls), seed + ': the same calls, opinions and gaps');
      t.eq(SB.Tutorial.calls(a), SB.Tutorial.calls(b), seed + ': and the same list');
    });
    /* which call may be off is drawn from a generator of its own: weighing moves no shared stream and changes nothing else */
    const s = H.newGame(SB, { seed: 'friend-1' });
    t.ok(s.story.tutorial.calls && Array.isArray(s.story.tutorial.calls.cand) && !s.story.tutorial.calls.weighed, 'a new guided game has the record from the start, not yet weighed');
    t.eq(SB.Tutorial.calls(s), [], 'and no call is named before the show is booked');
    const before = JSON.stringify(s); SB.Tutorial.calls(s); SB.Tutorial.current(s);
    t.eq(JSON.stringify(s), before, 'calls() and current() only read');
  });

  /* ---------------- either option works ---------------- */
  H.section(t, 'either option of each call goes past DRAFT and ASKS', () => {
    if (!three) { t.note('no game with three calls, the walks are skipped'); return; }
    const picks = s => {
      const K = s.story.tutorial.calls, ca = SB.Tutorial.cast(s);
      return { a: { closer: K.CLOSER.a, kids: K.OPENER.a, sound: ca.sound }, b: { closer: K.CLOSER.b, kids: K.OPENER.b, sound: 'player' },
               mix1: { closer: K.CLOSER.b, kids: K.OPENER.a, sound: ca.sound }, mix2: { closer: K.CLOSER.a, kids: K.OPENER.b, sound: 'player' } };
    };
    ['a', 'b', 'mix1', 'mix2'].forEach(w => {
      const s = guided(three), p = picks(s)[w], sid = SB.Tutorial.current(s).showId, K = s.story.tutorial.calls, ca = SB.Tutorial.cast(s);
      if (w === 'b') {
        /* before anybody is drafted either closer would play for a cut of the door; once one is drafted, that one does */
        t.ok(SB.Tutorial.ask(s, K.CLOSER.a, sid) && SB.Tutorial.ask(s, K.CLOSER.b, sid), 'before the draft, either band that could close plays for a cut of the door');
        t.eq(SB.Tutorial.ask(s, K.OPENER.b, sid), null, 'an opener\'s own ask stands');
      }
      const r = book(s, p), sh = s.shows[sid];
      t.eq(r.afterDraft, 'ASKS', w + ': the draft with these two bands finishes DRAFT');
      t.eq(r.wrong, null, w + ': and nothing scolds the pick');
      t.eq(r.stages.filter(x => x.stage !== 'SOUND').map(x => x.bandId), [p.closer, p.kids], w + ': the asks point at the bands that were drafted, the closer first');
      t.ok(r.stages.filter(x => x.stage !== 'SOUND').every(x => x.two === null && x.alt === null), w + ': with the plain line, now that the choice is made');
      t.eq(r.afterAsks, 'ASKS:WAIT', w + ': everybody asked, sound sorted: wait');
      t.eq(r.step, 'FLYER', w + ': every yes came and the walkthrough is at the flyer');
      t.eq(sh.bill.slots.map(x => x.bandId), [p.kids, ca.touring, p.closer], w + ': the bill is the three that were drafted, in the booker\'s order');
      t.eq(sh.crew.sound, p.sound, w + ': sound is ' + (p.sound === 'player' ? 'the house PA' : 'the sound person'));
      if (w === 'b') {
        t.eq(SB.Tutorial.ask(s, K.CLOSER.b, sid), { pay: 'SHARE', amount: 0 }, 'the other closer, drafted, closes for a cut of the door');
        t.eq(SB.Tutorial.ask(s, K.CLOSER.a, sid), null, 'and the one left off the bill keeps its own ask');
        const slot = sh.bill.slots.filter(x => x.bandId === K.CLOSER.b)[0];
        t.eq(slot && slot.pay, 'SHARE', 'the bill has them on a share');
        /* the sound stage: two options, the person to point at, and which way the friend leans */
        t.ok(r.sound && r.sound.alt === 'HOUSE_PA' && r.sound.personId === ca.sound && [ca.sound, 'HOUSE_PA'].indexOf(r.sound.lean) >= 0, 'the sound stage carries the house PA as the other option and still points at the person');
        t.eq(r.sound.two, K.SOUND.says === 'b' ? 'SOUND_PA' : 'SOUND', 'its line is the one for the way the friend leans');
        t.ok(/house PA/.test(r.sound.more) && r.sound.more.indexOf(s.people[ca.sound].first) >= 0 && /I'd/.test(r.sound.more) && words(r.sound.more) <= 25 && !/\{|\}|undefined/.test(r.sound.more), 'and names both ways with an opinion: "' + r.sound.more + '"');
        t.ok(r.stages.filter(x => x.stage === 'SOUND').length === 1, 'the house PA finishes the SOUND stage at once');
        t.eq(SB.Tutorial.payout(s).length, 0, 'no payout lines before the settle');
      }
    });
    /* both bands that could close on one draft: the bigger draw closes */
    const s = guided(three), sid = SB.Tutorial.current(s).showId, K = s.story.tutorial.calls, ca = SB.Tutorial.cast(s);
    const d = id => SB.Bands.publicDraw(s, s.bands[id], 'city');
    const big = d(K.CLOSER.b) > d(K.CLOSER.a) ? K.CLOSER.b : K.CLOSER.a, small = big === K.CLOSER.a ? K.CLOSER.b : K.CLOSER.a;
    SB.Card.setDraft(s, sid, { order: [big, ca.touring, small] }); SB.Tutorial.notify(s, 'STEP');
    let c = SB.Tutorial.current(s);
    t.ok(c.step === 'DRAFT' && c.stage === 'ORDER' && c.bandId, 'both closers drafted with the smaller one last: the order is taught (' + c.step + ':' + c.stage + ')');
    SB.Card.setDraft(s, sid, { order: [small, ca.touring, big] }); SB.Tutorial.notify(s, 'STEP');
    c = SB.Tutorial.current(s);
    t.ok(c.step === 'ASKS' && c.stage === 'LOCAL' && c.bandId === big, 'with the bigger draw last the bill is in order, and the bigger one is asked to close');
    /* the touring band second to last is never up for debate */
    const s2 = guided(three), sid2 = SB.Tutorial.current(s2).showId, K2 = s2.story.tutorial.calls, ca2 = SB.Tutorial.cast(s2);
    SB.Card.setDraft(s2, sid2, { order: [ca2.touring, K2.OPENER.b, K2.CLOSER.b] }); SB.Tutorial.notify(s2, 'STEP');
    c = SB.Tutorial.current(s2);
    t.ok(c.step === 'DRAFT' && c.stage === 'ORDER' && c.bandId === K2.OPENER.b && c.wrong && c.wrong.indexOf(s2.bands[K2.CLOSER.b].name) >= 0, 'the other two bands out of order are still put in order, and the line names the bands that were drafted');
  });

  /* ---------------- the ratings name the call ---------------- */
  H.section(t, 'after the show the ratings name each call', () => {
    if (!three) return;
    const offSeed = (games.filter(g => g.n === 3 && g.off)[0] || {}).seed || three;
    [[three, 'a'], [offSeed, 'b'], [three, 'none']].forEach(([seed, w]) => {
      const s = guided(seed), K = s.story.tutorial.calls, ca = SB.Tutorial.cast(s), sid = SB.Tutorial.current(s).showId;
      const p = w === 'b' ? { closer: K.CLOSER.b, kids: K.OPENER.b, sound: 'player' } : { closer: K.CLOSER.a, kids: K.OPENER.a, sound: w === 'none' ? null : ca.sound };
      const friend = SB.Chapters.slots(s).outgoing, tag = seed + ' ' + w + ': ';
      t.eq(SB.Ratings.build(s, sid).calls, [], tag + 'no call is named before the show is played');
      const r = book(s, p);
      if (r.step !== 'FLYER') { t.ok(false, tag + 'the show was not booked (' + r.step + ')'); return; }
      const { early } = play(s);
      t.ok(s.shows[sid].status === 'PLAYED', tag + 'the guided show is played');
      t.ok(early.length === 3 && early.every(x => x.took !== null && x.off === null && x.gap === null), tag + 'on the night what you took is known, and the answer is still not');
      const list = SB.Tutorial.calls(s), rc = SB.Ratings.build(s, sid).calls;
      const want = k => (p[k === 'CLOSER' ? 'closer' : (k === 'OPENER' ? 'kids' : 'sound')]);
      list.forEach(x => {
        const mine = x.k === 'SOUND' ? (want(x.k) === 'player' ? 'HOUSE_PA' : want(x.k)) : want(x.k);
        t.eq(x.took, mine === null ? 'NEITHER' : (mine === x.says.id ? 'SAID' : 'OTHER'), tag + x.k + ' took');
        t.ok(typeof x.off === 'boolean' && typeof x.gap === 'number' && x.gap >= 0, tag + x.k + ' has its answer now (off ' + x.off + ', gap ' + x.gap + ')');
      });
      t.eq(list.filter(x => x.off).map(x => x.k), K.off ? [K.off] : [], tag + 'at most one call is off, the one the record names');
      t.eq(rc.map(x => x.k), list.map(x => x.k), tag + 'the ratings have a line for each call');
      rc.forEach((x, n) => {
        t.ok(x.text && x.text.indexOf(friend) === 0 && !/\{|\}|undefined|NaN/.test(x.text), tag + x.k + ' names the friend: "' + x.text + '"');
        t.ok(x.took === list[n].took && x.off === list[n].off && x.n === Math.round(list[n].gap), tag + x.k + ' carries took, off and n');
        const same = x.k === 'SOUND' ? x.n < SB.Ratings.CALL_SAME.money : x.n <= SB.Ratings.CALL_SAME.heads;
        if (x.took === 'NEITHER') t.ok(/nothing to compare/.test(x.text), tag + x.k + ' neither option taken is said so');
        else if (same) t.ok(/the same/.test(x.text) && !/\d/.test(x.text.replace(/\$?\d+ [A-Za-z]/, '')), tag + x.k + ' a gap this small is said as no real difference');
        else t.ok(x.text.indexOf(x.k === 'SOUND' ? '$' + x.n : String(x.n)) >= 0, tag + x.k + ' says the number (' + x.n + ')');
        if (x.off && x.took === 'SAID') t.ok(/would have (brought|left you) about .* more/.test(x.text), tag + x.k + ' did what the friend said and the other was a little better');
        if (x.off && x.took === 'OTHER') t.ok(/and that (brought|left you) about .* more/.test(x.text), tag + x.k + ' went their own way and it was a little better');
      });
      /* the envelope has no sound line when the house PA ran it */
      if (w === 'b') t.eq(s.shows[sid].crew.sound, 'player', tag + 'the house PA ran the sound');
      /* any other show, and a save from before the calls */
      t.eq(SB.Ratings.build(s, 'no-such-show').calls, [], tag + 'another show has no calls');
      const old = copy(s); delete old.story.tutorial.calls;
      t.eq(SB.Ratings.build(old, sid).calls, [], tag + 'a save with no t.calls has none');
      t.eq(SB.Tutorial.calls(old), [], tag + 'and calls() is empty for it');
      const other = copy(s); other.story.tutorial.showId = 'elsewhere';
      t.eq(SB.Ratings.build(other, sid).calls, [], tag + 'a show that is not the guided one has none');
      t.eq(SB.Ratings.build(s, sid).screens.length, 6, tag + 'and the six screens are as they were');
    });
  });

  /* ---------------- the settle line and the envelope with the house PA ---------------- */
  H.section(t, 'the house PA is not somebody to pay', () => {
    if (!three) return;
    const s = guided(three), K = s.story.tutorial.calls, sid = SB.Tutorial.current(s).showId, { tell, cur, evening, night } = driver(s);
    const r = book(s, { closer: K.CLOSER.a, kids: K.OPENER.a, sound: 'player' });
    if (r.step !== 'FLYER') { t.ok(false, 'the show was not booked (' + r.step + ')'); return; }
    SB.Jobs.setFlyer(s, sid, { template: 'x' }); tell();
    SB.Week.doNow(s, cur().jobId, {}); tell();
    for (let g = 0; g < 40 && cur() && ['WORD', 'WAIT'].indexOf(cur().step) >= 0; g++) { if (cur().stage === 'PICK') tell('WORD_OUT'); else night(); }
    for (let g = 0; g < 4 && !(s.clock.stop && s.clock.stop.kind === 'SHOW_NIGHT'); g++) { SB.Week.endNight(s); evening(); }
    let step = SB.Night.begin(s, sid), guard = 0; tell();
    while (step && step.stop && step.stop.kind === 'DECISION' && guard++ < 12) { const d = step.stop.decision; step = SB.Night.next(s, sid, { decisionId: d.id, optionId: L2.firstEnabled(d) }); }
    tell();
    const c = cur();
    t.ok(c && c.step === 'SETTLE', 'the envelope is up (' + (c && c.step) + ')');
    if (!c || c.step !== 'SETTLE') return;
    t.eq(SB.Tutorial.payout(s).map(x => x.k), ['ROOM', 'TOURING', 'LOCALS', 'YOU'], 'paying out has no sound line when the house PA ran it');
    t.ok(c.more && c.more.indexOf(s.people[SB.Tutorial.cast(s).sound].first) < 0 && /Pay the room and/.test(c.more), 'and the line names nobody to pay for sound: "' + c.more + '"');
  });

  /* ---------------- an old save ---------------- */
  H.section(t, 'a save with no t.calls walks as before', () => {
    const s = H.newGame(SB, { seed: three || 'friend-0' });
    delete s.story.tutorial.calls;                           // a game started before the calls
    const c = toDraft(s), ca = SB.Tutorial.cast(s), sid = c.showId, Tx = SB.Content.story.tutorial;
    t.eq(s.story.tutorial.calls, undefined, 'nothing makes the calls for it');
    t.eq(SB.Tutorial.calls(s), [], 'calls() is empty');
    t.ok(c.step === 'DRAFT' && c.stage === 'DRAFT' && c.bandId === ca.kids && c.two === null && c.alt === null && c.lean === null, 'the notebook stage points at the cast\'s opener, with one option (' + c.step + ':' + c.stage + ')');
    t.eq(c.more, SB.text.render(Tx.steps.DRAFT.stages.DRAFT, SB.Tutorial.slots(s), null), 'and says the friend\'s old line');
    t.ok(SB.Tutorial.rig(s, { kind: 'BAND_PLAY', toId: ca.closer, showId: sid }) && SB.Tutorial.rig(s, { kind: 'BAND_PLAY', toId: ca.kids, showId: sid }), 'the two locals are rigged as before');
    t.eq(SB.Tutorial.ask(s, ca.closer, sid), { pay: 'SHARE', amount: 0 }, 'the closer plays for a cut of the door as before');
    const r = book(s, { closer: ca.closer, kids: ca.kids, sound: ca.sound });
    t.eq([r.afterDraft, r.step], ['ASKS', 'FLYER'], 'the cast\'s own three and the sound person go past DRAFT and ASKS');
    t.eq(r.stages.map(x => x.stage), ['LOCAL', 'KIDS', 'SOUND'], 'through the same three stages');
    t.ok(r.sound && r.sound.two === null && r.sound.alt === null && r.sound.more === SB.text.render(Tx.steps.ASKS.stages.SOUND, SB.Tutorial.slots(s), null), 'and the sound stage says its old line');
    t.eq(s.story.tutorial.calls, undefined, 'and still no calls on the save');
    t.eq(SB.Ratings.build(s, sid).calls, [], 'the ratings name none');
    /* a skipped walkthrough has none either */
    const k = H.newGame(SB, { seed: 'friend-skip', tutorial: false });
    t.eq(SB.Tutorial.calls(k), [], 'a game that skipped the walkthrough has no calls');
    t.eq(SB.Tutorial.named(k), [], 'and names no bands');
  });

  /* ---------------- the words ---------------- */
  H.section(t, 'the two-option lines and the sentences for the ratings', () => {
    const T = SB.Content.story.tutorial, D = T.steps.DRAFT, A = T.steps.ASKS, C = T.calls;
    t.eq(Object.keys(D.two || {}), ['OPEN', 'CLOSE'], 'the notebook has a two-option line for who opens and for who closes');
    t.eq(Object.keys(A.two || {}), ['LOCAL', 'KIDS', 'SOUND', 'SOUND_PA'], 'the asks have one for each band call and two for sound (one for each way the friend leans)');
    [['DRAFT.two.OPEN', D.two.OPEN, ['{kids}', '{altKids}']], ['DRAFT.two.CLOSE', D.two.CLOSE, ['{local}', '{alt}']], ['ASKS.two.LOCAL', A.two.LOCAL, ['{local}', '{alt}']],
     ['ASKS.two.KIDS', A.two.KIDS, ['{kids}', '{altKids}']], ['ASKS.two.SOUND', A.two.SOUND, ['{sound}', 'house PA']], ['ASKS.two.SOUND_PA', A.two.SOUND_PA, ['{sound}', 'house PA']]].forEach(([k, v, names]) => {
      t.ok(budget(v) <= 25, k + ' is 25 words or fewer (' + budget(v) + ')');
      t.ok(names.every(n => v.indexOf(n) >= 0), k + ' names both options');
      t.ok(/I'd/.test(v) && !/\byou (have to|must|need to)\b/i.test(v), k + ' is an opinion and no order');
    });
    t.ok(/I'd pay \{sound\}/.test(A.two.SOUND) && /I'd use the PA/.test(A.two.SOUND_PA), 'the two sound lines lean each way');
    t.ok(A.twoNudges && /house PA/.test(A.twoNudges.SOUND) && /\{sound\}/.test(A.twoNudges.SOUND) && budget(A.twoNudges.SOUND) <= 25, 'the sound nudge pushes neither option');
    t.ok(/Text \{sound\}/.test(A.stages.SOUND) && /second to last/.test(D.stages.DRAFT), 'the one-option lines are kept for a call with no second option');
    const cases = ['SAID_GOOD', 'SAID_OFF', 'OTHER_GOOD', 'OTHER_OFF', 'SAID_SAME', 'OTHER_SAME', 'NEITHER'];
    ['CLOSER', 'OPENER'].forEach(k => {
      t.eq(Object.keys(C[k]), cases, k + ' has a sentence for every case');
      cases.forEach(c => t.ok(C[k][c].indexOf('{friend} said to ask {pick}') === 0 && /\.$/.test(C[k][c]), k + '.' + c + ' starts with what the friend said'));
      ['SAID_GOOD', 'SAID_OFF', 'OTHER_GOOD', 'OTHER_OFF'].forEach(c => t.ok(/about \{n\} (more|fewer) people/.test(C[k][c]) && /\{other\}/.test(C[k][c]), k + '.' + c + ' says the gap in people and names the other band'));
      ['SAID_SAME', 'OTHER_SAME', 'NEITHER'].forEach(c => t.ok(!/\{n/.test(C[k][c]), k + '.' + c + ' says no number'));
    });
    const sc = [];
    ['PA_', 'PERSON_'].forEach(p => cases.forEach(c => sc.push(p + c)));
    t.eq(Object.keys(C.SOUND).sort(), sc.slice().sort(), 'sound has every case for each way the friend can lean');
    Object.keys(C.SOUND).forEach(k => {
      t.ok(C.SOUND[k].indexOf('{friend} said to ' + (/^PA_/.test(k) ? 'use the house PA' : 'pay {person}')) === 0, 'SOUND.' + k + ' starts with what the friend said');
      if (/_(GOOD|OFF)$/.test(k)) t.ok(/about \{n:money\}/.test(C.SOUND[k]), 'SOUND.' + k + ' says the gap in dollars');
    });
    t.eq(C.housePa, 'the house PA', 'the house PA has its name');
    t.eq(SB.Tutorial.FRIEND_OFF, { chance: .5, heads: [2, 8], money: [10, 40] }, 'FRIEND_OFF is the rule the build calls give');
  });
};
