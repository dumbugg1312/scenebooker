'use strict';
// feed.test — design/spec/15-show-flow.md sections 10 and 11 (lane D2).
//   * SB.Feed.afterShow: 5 to 8 posts, once per show, the night's lessons each on a post, handles lowercase and stable;
//   * daily: the morning after makes 3 to 6 more with an old head and somebody from out of town; town posts now and then;
//   * file: files the lesson (SB.IRL.file), learned() lists filed lessons only, old shown lessons count as filed;
//   * repost: spends a quarter hour, capped a day, followers and name, hype on the next announced show up to the cap;
//   * the cap drops the oldest unfiled post first; a save without state.feed loads;
//   * SB.Ratings.build: the six screens, marks out of C.RATINGS.marks with hidden causes left out, works without deltas.
const H = require('../helpers.js');
const golden = require('../fixtures/golden.js');

module.exports = function (t) {
  if (!H.needs(t, ['Night', 'Money', 'Model', 'Forecast', 'Notebook', 'Week', 'Game'], 'the feed')) return;
  const SB = H.fresh({ packs: ['pensacola'], text: true });
  const C = SB.Config;
  t.ok(SB.Feed && SB.Ratings && SB.Content.feed, 'SB.Feed, SB.Ratings and SB.Content.feed are loaded');

  function handMade() {
    const f = golden.build(SB, { notebook: true }), st = f.state, show = f.show;
    show.status = 'PLAYED'; show.night = null;
    show.result = {
      heads: 80, verdict: 'THIN', vsPar: 'UNDER', verdictLine: 'x', par: { heads: 95, q: 60 }, call: { lo: 70, hi: 110, mid: 90, inside: true },
      door: { gross: 800, price: 10 }, playerNet: 40, short: false, turnedAway: 0,
      hostScores: {}, name: { from: 31, to: 31.4 }, word: { from: 10, to: 11 }, followers: { from: 420, to: 431 }, regulars: { won: 3, lost: 1 },
      comments: [{ id: 'c1', voice: 'KID', byId: null, byName: 'Sam', cause: 'DOOR_PRICE', dir: -1, kind: 'READING', hid: { wrong: false } },
                 { id: 'c2', voice: 'OLD_HEAD', byId: null, byName: 'Ray', cause: 'RUNTIME', dir: -1, kind: 'READING', hid: { wrong: true, trueCause: 'ORDER' } }],
      causes: [{ cause: 'PROMO_FLYER', d: -9, hidden: false }, { cause: 'NIGHT', d: 6, hidden: false }, { cause: 'DRAW_AWAY', d: -5, hidden: true },
               { cause: 'DOOR_PRICE', d: -3, hidden: false }, { cause: 'SOUND', d: 2, hidden: false }],
      irl: { lessons: ['cause:PROMO_FLYER', 'cause:NIGHT', 'cause:DRAW_AWAY'], whatIf: [{ cause: 'PROMO_FLYER', n: 9, gen: null, money: 90 }], unknown: { cause: 'DRAW_AWAY', n: 5 }, settle: null },
      luck: [{ k: 'RAIN', d: -4, text: 'rain' }]
    };
    show.bill.slots.forEach(s => { show.result.hostScores[s.bandId] = 0.5; });
    st.clock.day = show.day;
    return f;
  }

  H.section(t, 'afterShow', () => {
    const f = handMade(), st = f.state, streams0 = JSON.stringify(st.rng.streams);
    const made = SB.Feed.afterShow(st, f.show.id);
    t.ok(made.length >= C.FEED.afterShow[0] && made.length <= C.FEED.afterShow[1], made.length + ' posts after the show');
    t.eq(SB.Feed.afterShow(st, f.show.id), [], 'once per show');
    ['cause:PROMO_FLYER', 'cause:NIGHT', 'cause:DRAW_AWAY'].forEach(k => t.ok(made.some(p => p.lessonKey === k), 'a post carries ' + k));
    t.ok(!made.some(p => p.lessonKey === 'cause:RUNTIME'), 'a wrong reading carries no lesson');
    t.ok(made.every(p => p.body && /^[a-z0-9_]+$/.test(p.handle)), 'every post has words and a lowercase handle');
    t.ok(made.every(p => ['SHOW', 'BAND', 'TOWN', 'OLDHEAD', 'OUTOFTOWN'].indexOf(p.kind) >= 0 && p.showId === f.show.id), 'kinds and show');
    const bodies = made.map(p => p.body);
    t.eq(new Set(bodies).size, bodies.length, 'no post said twice');
    t.ok(made.some(p => p.kind === 'BAND' && p.byId), 'a band on the bill posts');
    t.ok(SB.Content.feed.band.THANKS_FED && made.filter(p => p.kind === 'BAND').every(p => SB.Content.feed.band.THANKS_FED.every(x => SB.text.render(x, { town: '', room: '' }).slice(0, 12) !== p.body.slice(0, 12))),
         'nobody fed the bands, so no thanks for the food (F30: band.THANKS_FED)');
    const bp = made.filter(p => p.byId)[0];
    t.eq(SB.Feed.handleOf(st, bp.byId), bp.handle, 'a handle is stable per person');
    t.ok(JSON.stringify(st.rng.streams) !== streams0, 'drawn from the seeded streams');
    t.ok(SB.Feed.fresh(st), 'fresh after a show');
    SB.Feed.read(st);
    t.ok(!SB.Feed.fresh(st), 'not fresh once read');
    // deterministic
    const g = handMade(), m2 = SB.Feed.afterShow(g.state, g.show.id);
    t.eq(m2.map(p => p.body + p.handle), made.map(p => p.body + p.handle), 'the same seed makes the same posts');
  });

  /* round 4 (G35): a plate is only handed over on a night the show fed the bands */
  H.section(t, 'food thanks are only for a show that fed the bands', () => {
    const FOOD = /food|plate|\bfed\b|meal|pasta|dinner|sandwich|burrito|snack|casserole/i;
    function posts(fed) {
      const f = handMade(), st = f.state, out = [];
      f.show.prep = f.show.prep || {}; f.show.prep.food = fed ? f.show.day - 2 : null;
      f.show.result.causes = [{ cause: 'HOSPITALITY', d: 6, hidden: false }, { cause: 'PAY', d: 4, hidden: false }];
      f.show.result.hostScores = {}; f.show.bill.slots.forEach(s => { f.show.result.hostScores[s.bandId] = 0.5; });
      for (let i = 0; i < 120; i++) {
        st.feed = undefined;
        SB.Feed.afterShow(st, f.show.id);
        SB.Feed.list(st, {}).forEach(p => out.push(p));
      }
      return out;
    }
    const unfed = posts(false), fed = posts(true);
    t.ok(unfed.length > 200, unfed.length + ' posts over many nights with no food given');
    t.eq(unfed.filter(p => FOOD.test(p.body)).map(p => p.body).filter((x, i, a) => a.indexOf(x) === i), [], 'no post thanks anybody for food when the bands were not fed');
    t.ok(fed.some(p => /fed|plate|pasta|meal|food/i.test(p.body)), 'a fed show can still be thanked for the food');
    t.ok(fed.filter(p => p.cause === 'HOSPITALITY').every(p => !/no food/i.test(p.body)), 'and a fed show is never said to have had no food');
    t.eq(SB.Feed.fedBands ? [SB.Feed.fedBands({ prep: { food: 0 } }), SB.Feed.fedBands({ prep: { food: null } }), SB.Feed.fedBands({ prep: { food: false } }), SB.Feed.fedBands({})] : 'n/a', SB.Feed.fedBands ? [true, false, false, false] : 'n/a', 'fedBands: the day it was done counts, nothing else does');
  });

  H.section(t, 'the morning after and the town', () => {
    const f = handMade(), st = f.state;
    SB.Feed.afterShow(st, f.show.id); SB.Feed.read(st);
    t.eq(SB.Feed.daily(st).filter(r => r.showId).length, 0, 'nothing the same night');
    st.clock.day = f.show.day + 1;
    const recs = SB.Feed.daily(st), m = recs.filter(r => r.showId === f.show.id)[0];
    t.ok(m && m.posts.length >= C.FEED.morning[0] && m.posts.length <= C.FEED.morning[1], 'the morning after: ' + (m && m.posts.length));
    const posts = m.posts.map(id => SB.Feed.get(st, id));
    t.ok(posts.some(p => p.kind === 'OLDHEAD') && posts.some(p => p.kind === 'OUTOFTOWN'), 'an old head and somebody from out of town');
    t.ok(SB.Feed.fresh(st), 'fresh the day after');
    t.eq(SB.Feed.daily(st).filter(r => r.showId).length, 0, 'the morning comes once');
    let town = 0;
    for (let d = 2; d < 72; d++) { st.clock.day = f.show.day + d; town += SB.Feed.daily(st).filter(r => !r.showId).length; }
    t.ok(town >= 8 && town <= 35, town + ' town posts in ten weeks (about ' + C.FEED.townPerWeek + ' a week)');
    t.ok(SB.Feed.list(st, { kind: 'TOWN' }).every(p => p.showId === null), 'town posts have no show');
    const l = SB.Feed.list(st, {});
    t.ok(l.every((p, i) => !i || l[i - 1].n > p.n), 'list is newest first');
  });

  H.section(t, 'filing lessons', () => {
    const f = handMade(), st = f.state;
    st.notebook.irl = { 'cause:SOUND': { shown: 2 } };                 // shown before filing existed
    t.ok(SB.IRL.isFiled(st, 'cause:SOUND'), 'a lesson shown before this change counts as filed');
    SB.IRL.pick(st, f.show.id, { causes: [{ cause: 'ORDER', d: -5, hidden: false }], door: { price: 10 } });
    t.ok(!SB.IRL.isFiled(st, 'cause:ORDER'), 'pick shows a lesson but does not file it');
    t.eq(SB.IRL.learned(st).map(x => x.key), ['cause:SOUND'], 'learned lists filed lessons only');
    const made = SB.Feed.afterShow(st, f.show.id), p = made.filter(x => x.lessonKey === 'cause:PROMO_FLYER')[0];
    const r = SB.Feed.file(st, p.id);
    t.ok(r.ok && r.key === 'cause:PROMO_FLYER' && !r.already, 'filing a post files its lesson');
    t.eq(p.filed, st.clock.day, 'the post shows FILED');
    t.eq(st.notebook.irl['cause:PROMO_FLYER'].filed, st.clock.day, 'filed on the day');
    t.ok(SB.IRL.learned(st).some(x => x.key === 'cause:PROMO_FLYER' && x.step === 'ANNOUNCE'), 'and listed under its step');
    t.ok(SB.Feed.file(st, p.id).already, 'filing twice changes nothing');
    const plain = made.filter(x => !x.lessonKey)[0];
    if (plain) t.ok(!SB.Feed.file(st, plain.id).ok, 'a post with no lesson files nothing');
    t.eq(SB.IRL.step('cause:FLYER_INFO'), 'ANNOUNCE', 'FLYER_INFO is filed at the flyer step');
    t.throws(() => SB.IRL.file(st, 'nonsense'), 'not a lesson key');
  });

  H.section(t, 'reposting', () => {
    const f = handMade(), st = f.state;
    const next = JSON.parse(JSON.stringify(f.show)); next.id = 'sNext'; next.status = 'CONFIRMED'; next.result = null; next.day = f.show.day + 20;
    next.promo = next.promo || {}; next.promo.announce = f.show.day - 1; delete next.promo.hype; st.shows.sNext = next;
    const made = SB.Feed.afterShow(st, f.show.id);
    const fol0 = st.player.followers, name0 = st.player.name;
    const r = SB.Feed.repost(st, made[0].id);
    if (!r.ok) { t.note('repost refused here: ' + r.code + ' ' + r.why); return; }
    t.eq(st.player.followers, fol0 + C.FEED.repost.followers, 'followers');
    t.ok(st.player.name > name0, 'a little name');
    t.eq(r.showId, 'sNext', 'the next announced show gets the reach');
    t.near(next.promo.hype, C.FEED.repost.hype, 1e-9, 'promo.hype');
    t.eq(SB.Feed.repost(st, made[0].id).code, 'ALREADY', 'a post is reposted once');
    let n = 1;
    for (let i = 1; i < made.length; i++) if (SB.Feed.repost(st, made[i].id).ok) n++;
    t.ok(n <= C.FEED.maxPerDay, n + ' reposts today, at most ' + C.FEED.maxPerDay);
    t.ok(next.promo.hype <= C.FEED.repost.hypeMax + 1e-9, 'hype stays under its cap');
  });

  H.section(t, 'cap and old saves', () => {
    const f = handMade(), st = f.state;
    delete st.feed;
    t.eq(SB.Feed.list(st, {}), [], 'a save without a feed loads empty');
    t.ok(!SB.Feed.fresh(st), 'and nothing is fresh');
    SB.Feed.afterShow(st, f.show.id);
    const first = st.feed.posts[0]; first.filed = 1;
    for (let d = 1; st.feed.posts.length < C.FEED.cap; d++) { st.clock.day = f.show.day + d; st.feed.townDay = -1; SB.Feed.daily(st); if (d > 5000) break; }
    st.feed.shows = {}; f.show.day = st.clock.day; SB.Feed.afterShow(st, f.show.id);
    t.eq(st.feed.posts.length, C.FEED.cap, 'capped at ' + C.FEED.cap);
    t.eq(st.feed.posts[0].id, first.id, 'a filed post is kept; the oldest unfiled goes');
  });

  H.section(t, 'ratings', () => {
    const f = handMade(), st = f.state, R = SB.Ratings.build(st, f.show.id), s = R.screens;
    t.eq(s.map(x => x.id), ['NIGHT', 'BOOKED', 'RIGHT', 'WORK', 'BANDS', 'YOU'], 'six screens in order');
    t.eq([s[0].heads, s[0].usual, s[0].verdict, s[0].money.playerNet], [80, 95, 'THIN', 40], 'the night');
    const marks = s[1].marks;
    t.eq(marks.map(m => m.part), ['BILL', 'WORD', 'ROOM', 'DOOR', 'MONEY'], 'five parts');
    t.ok(marks.every(m => m.mark >= 1 && m.mark <= C.RATINGS.marks && m.of === C.RATINGS.marks), 'marks out of ' + C.RATINGS.marks);
    const by = {}; marks.forEach(m => { by[m.part] = m; });
    t.ok(by.WORD.mark < 3, 'a late flyer marks the word down (' + by.WORD.mark + ')');
    t.ok(by.ROOM.mark > 3, 'the right night marks the room up (' + by.ROOM.mark + ')');
    t.eq(by.BILL.mark, 3, 'the hidden draw-away is left out of the bill');
    t.eq(by.BILL.measured, false, 'nothing measured on the bill');
    t.eq(s[2].rows.map(r => r.cause), ['NIGHT', 'SOUND'], 'what went right');
    t.eq(s[2].rows[0].dollars, 60, 'worth in dollars at the door');
    t.eq(s[3].rows.map(r => r.cause), ['PROMO_FLYER', 'DOOR_PRICE'], 'what needs work leaves the unknown out');
    t.ok(s[3].rows[0].whatIf && s[3].rows[0].lesson === 'cause:PROMO_FLYER', 'with what would have changed it and the lesson');
    t.eq(s[3].unknown.cause, 'DRAW_AWAY', 'the unknown is told apart');
    t.eq(s[3].lessons.length, 3, 'the lessons');
    t.ok(s[4].bands.length === f.show.bill.slots.length && !s[4].measured, 'bands without deltas');
    t.ok(s[5].bars.some(b => b.k === 'followers' && b.to === 431), 'you, without deltas');
    f.show.result.deltas = { you: { name: [31, 31.4], word: [10, 11], regulars: [60, 62], followers: [420, 431], vibe: [30, 44], stress: [20, 28], cash: [100, 140] },
                             bands: [{ bandId: f.show.bill.slots[0].bandId, trust: [50, 54], pull: [14, 15], why: ['PAID'], rub: 1.2 }], room: { rel: [50, 52] } };
    const D = SB.Ratings.build(st, f.show.id).screens;
    t.eq(D[5].bars.map(b => b.k), ['name', 'word', 'regulars', 'followers', 'vibe', 'stress', 'cash'], 'seven bars from deltas');
    t.eq(D[4].bands[0].trust, [50, 54], 'band trust before and after');
    t.eq(SB.Ratings.build(st, 'nope').screens, [], 'no show, no screens');
  });

  H.section(t, 'a real night', () => {
    const f = golden.build(SB, { notebook: true }); f.withLuck(); f.show.night = null;
    SB.Night.auto(f.state, 's1', { settle: 'FAIR' });
    const res = f.state.shows.s1.result;
    t.ok(res, 'played');
    SB.Feed.afterShow(f.state, 's1');   // Night.finish already made them: a second call adds nothing
    const made = f.state.feed.posts.filter(p => p.showId === 's1');   // the fixture plays a night ahead of its clock, so list() (today and before) would hide them
    t.ok(made.length >= 5 && made.length <= 8, made.length + ' posts from a real night');
    (res.irl.lessons || []).forEach(k => t.ok(made.some(p => p.lessonKey === k), k + ' is on a post'));
    const R = SB.Ratings.build(f.state, 's1');
    t.eq(R.screens.length, 6, 'six screens from a real night');
  });

  H.section(t, 'the day word of a show night\'s posts is the same on the feed after the show and on the phone next morning', () => {
    const load = require('../load.js');
    try { load.run('js/ui/components.js'); load.run('js/ui/screens/feed.js'); } catch (e) { t.fail('the feed screen file loads in Node: ' + e.message); return; }
    const when = SB.UI.feedWhen;
    t.ok(typeof when === 'function', 'the feed screen gives out its day word');
    const f = handMade(), st = f.state, day = f.show.day;
    SB.Feed.afterShow(st, f.show.id);
    const x = st.feed.posts.find(p => p.showId === f.show.id && p.day === day);
    t.ok(!!x, 'a post written on the night of the show');
    st.clock.day = day;
    const night = when(st, x.day, x);
    st.clock.day = day + 1;
    t.eq(when(st, x.day, x), night, 'the morning after says the same word as the night');
    t.ok(/night$/.test(night) && night.toLowerCase().indexOf(SB.time.fmt(day, 'dow').toLowerCase()) === 0, 'and it names the night (' + night + ')');
    st.clock.day = day + 3;
    t.ok(when(st, x.day, x) !== night, 'a few days on it is a date');
    st.clock.day = day + 1;
    t.eq(when(st, day, { showId: null, day: day }), 'yesterday', 'a post not tied to a show says yesterday');
  });
};
