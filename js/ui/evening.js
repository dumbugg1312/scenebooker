/* Scene Booker — js/ui/evening.js
 * SB.UI.evening: the rest of tonight (design/spec/12-day-activities.md). One card, opened from the pinned night clock
 * ("things to do") and from the calendar's free notes, with everything SB.Evening offers tonight in two columns, at
 * home and out. Each is a paper scrap with a photocopied picture (a real kit cut-out through the copier's toner pass),
 * what it is, what it does for you and what it takes. Pressing one does it on the spot (user, 2026-11-22: buttons act,
 * never route to the calendar): the hours come off tonight, and what came of it comes back as a postcard on the sheet
 * (round 3, B2 b: the activity's own picture, one sentence, a lead when there is one, GOT IT). A refusal is still a toast.
 *
 *   SB.UI.evening.open()    the card, for the evening that is up
 *
 * Spec 15 section 7: one list in two parts. FOR THE SHOW: one block per show (SB.Jobs.todo, soonest first), each job a
 * row done on the spot with SB.Week.doNow (run size, paid or free and how sharp are picked inline on the row first).
 * FOR YOU: the activities above, with SEE WHAT PEOPLE POSTED first when the engine offers it (it opens the feed).
 * data-tut: todo-job (a row), todo-do (its button), todo-activity (an activity row).
 */
(function (SB) {
  'use strict';

  SB.Content.ui.evening = {
    title: 'The rest of tonight', label: 'Things to do tonight', open: 'things to do',
    openSay: 'Things to do with the rest of tonight: at home or out', note: 'Things to do tonight',
    noteSay: 'Pick something to do with the hours you have left', left: '{n} left tonight', none: 'No hours left. Staying up costs tomorrow.',
    close: 'done for now', takes: 'takes {n}', instant: 'ends tonight', cant: 'not tonight', goes: 'opens it',
    forShow: 'FOR THE SHOW', forYou: 'FOR YOU', doIt: 'DO IT', inTown: 'IN TOWN TONIGHT',
    /* round 4 (Q5, G6, G29): one flyer walk, the flyer row's two buttons, the warning before a long job */
    walkTitle: 'PUT UP FLYERS', walkGo: 'WALK THEM', walkSay: 'Put up flyers on the routes that are ticked', walkFirst: 'Tick a route first.', walked: 'The walk',
    routeOn: '{name}, {hours}, ticked', routeOff: '{name}, {hours}, not ticked',
    matGo: 'OPEN THE CRAFT MAT', matSay: 'Open the craft mat and make the flyer there', layOut: 'LAY IT OUT FOR ME',
    over: 'This runs {n} past your night. Tomorrow starts that much short.', by: 'by {day}', late: 'LATE, by {day}', hrsLeft: '{n} left tonight',
    today: 'tonight', tomorrow: 'tomorrow', inDays: 'in {n} days', daysOut: '{n} days out', noShows: 'No show needs anything from you tonight.',
    addresses: '{n} addresses, about {h}', noAddresses: 'Nobody on the list yet.', free: 'FREE', how: 'How', run: 'Run', effort: 'How sharp',
    ticked: 'done: {label}', doneLine: 'Done tonight.',
    /* what a job did, in people (round 3, F18) */
    moved: 'About {n} more people will hear about it. Crowd guess is now {lo} to {hi}.',
    movedOne: 'About one more person will hear about it. Crowd guess is now {lo} to {hi}.',
    afterShow: 'after the show',
    effortHint: 'Standard is an ordinary flyer. Rough is quick and plain, sharp takes longer and draws more eyes.',
    /* the postcard an evening comes back as (round 3, B2 b): one sentence for each kind of evening, and the lead it turned up */
    card: {
      label: 'How tonight went', ok: 'GOT IT',
      JOURNAL: 'You got the whole week out of your head and onto paper.',
      WORKOUT: 'You ran it off, and tomorrow at work you\'ll be steadier for it.',
      BED_EARLY: 'Lights out early, so tomorrow you\'ll have a little more time.',
      POST_PAGE: 'You posted on your page, and a few more people follow it now.',
      DIG_BANDS: 'You went through old show listings, and your guess at a band\'s draw is closer.',
      STICKERS: 'Your stickers and zines are up around town, and people are noticing them.',
      SHOW: 'You went to somebody else\'s show and watched how the room filled up.',
      OPEN_MIC: 'You spent the night at the open mic and came home with a clearer head.',
      DROP_BY: 'You stopped by the room and caught up with whoever runs it.',
      MARKET: 'You walked the tables at the market and handed out a few flyers.',
      MARKET_ART: 'You walked the tables at the art market and handed out a few flyers.',
      MARKET_SHOP: 'You flipped through the bins at the record store and talked shop with whoever was behind the counter.',
      FRIENDS: 'You spent a night with friends and talked about something other than booking for once.',
      SHIFT: 'You worked an extra shift, and the money is in the bank.',
      FEED: 'You caught up on what people posted.',
      /* four ways to say each (round 4, G16), picked from the person's name and the day so one meeting always reads the same */
      leadMet: [
        '{name} does {role} and said to text before your next show.',
        '{name} does {role}, and when the show came up said to text them the week of.',
        'You got talking with {name}, who does {role}, and came away with a number to text before your next show.',
        '{name} does {role} and asked what night your next show is. Text them before it.'
      ],
      leadMetPlain: [
        '{name} said to text before your next show.',
        '{name} put a number in your phone and said to text before your next show.',
        'You and {name} got to talking, and they said to text them before your next show.',
        '{name} asked when your next show is and said to text them the week of.'
      ],
      leadBand: [
        '{name} plays in a band and said to text before your next show.',
        '{name} plays in a band that practices two streets from you, and said to text before your next show.',
        'You got talking with {name}, who plays in a band, and came away with a number to text before your next show.',
        '{name} is in a band that plays out some, and said to text before your next show.'
      ],
      leadNights: '{room} has nothing booked on {nights} yet.',
      leadRegulars: '{n} more people around town know about your shows now.',
      leadRegular: 'One more person around town knows about your shows now.',
      /* round 5 (B1, B2): who you watched, what the person you met offered, the night a booker is not using */
      seen: 'You watched {a}. They\'re marked on your roster, and your guess at what they draw is closer.',
      seenBook: 'You watched {a}. They aren\'t on your roster, but they\'re in your notebook, and your guess at what they draw is closer.',
      seenMixed: 'You watched {a}. {b} marked on your roster, and your guess at what they draw is closer.',
      metOffer: '{name}: "{line}"',
      metOfferWhere: 'It\'s on the people page, and it will be on your next show\'s page.',
      spare: '{booker} isn\'t using {night} at {room}.',
      spareTake: 'TAKE THE NIGHT', spareTakeSay: 'Take {night} at {room} as a show of your own',
      spareNo: 'NOT NOW', spareNoSay: 'Leave {night} at {room} for now',
      spareBooked: 'It\'s booked. A show of your own is in the notebook.',
      spareHeld: 'The room wants something first, so the night is held for you. It\'s in the notebook.',
      and: '{a} and {b}'
    }
  };

  /* what each one is a picture of: kit roles (js/art/cutouts.js), the first that has photos wins */
  var ART = {
    JOURNAL: ['marker', 'envelope'], WORKOUT: ['road'], BED_EARLY: ['bedding', 'asleep'], POST_PAGE: ['handset', 'deskphone'],
    DIG_BANDS: ['cassette'], STICKERS: ['flyer', 'rubberstamp'], SHOW: ['crowd'], OPEN_MIC: ['singguitar', 'mic'],
    DROP_BY: ['storefront', 'house'], MARKET: ['merch', 'storefront'], FRIENDS: ['sitting', 'sofa'], SHIFT: ['carrying'],
    MARKET_ART: ['merch', 'storefront'], MARKET_SHOP: ['storefront', 'cassette']
  };
  var PAPERS = ['canary', 'pink', 'blue', 'green', 'white', 'goldenrod', 'salmon', 'lilac'];

  var closeFn = null, bodyEl = null, cardEl = null, postEl = null, sel = {}, ticked = [], openDay = null, walkSel = {};
  var EPS = 0.001;       // hours are halves; this only keeps a sum of them from missing by a hair

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function L(k, c) { return SB.text.label('ui.evening.' + k, c); }
  function safe(f, fb) { try { var v = f(); return v === undefined ? fb : v; } catch (e) { return fb; } }
  function game() { return safe(function () { return SB.UI.game(); }, null); }
  function cost(n) { return SB.Clock ? SB.Clock.cost(n) : String(n); }
  function res() { return Math.max(1, Math.min(2, SB.Finish && SB.Finish.res ? SB.Finish.res() : (typeof window !== 'undefined' && window.devicePixelRatio) || 1)); }

  /* ---- the picture: one real cut-out, pasted on grey, then the copier's toner pass on coloured paper ---- */
  function cutFor(type, seed) {
    var roles = ART[type] || ['standing'], list = [], i;
    for (i = 0; i < roles.length && !list.length; i++) list = (SB.Cutouts || []).filter(function (k) { return k.role === roles[i]; });
    if (!list.length) return null;
    return list[SB.rng.make('eve:' + seed).int(0, list.length - 1)];
  }
  function photo(type, seed, w, ht) {
    var d = typeof document !== 'undefined' ? document : null, cv, S = SB.Scenes, k = cutFor(type, seed), r = res();
    if (!d || !d.createElement) return null;
    cv = d.createElement('canvas'); cv.width = Math.round(w * r); cv.height = Math.round(ht * r);
    cv.className = 'ev-photo'; cv.setAttribute('aria-hidden', 'true');
    if (!k || !S || !S.paste || !S.copier || !S.loadCuts || typeof cv.getContext !== 'function') return cv;
    S.loadCuts([k.id], function () {
      safe(function () {
        var c = cv.getContext('2d'), fit = k.w / k.h > w / ht, rr = SB.rng.make('evp:' + seed);
        if (!c) return;
        c.scale(r, r);
        c.fillStyle = '#d6d6d6'; c.fillRect(0, 0, w, ht);
        S.paste(c, k.id, fit ? { x: w / 2, y: ht * 0.98, w: w * 0.96, rot: rr.range(-0.04, 0.04), border: 3, bright: 1.1, contrast: 1.2, flip: rr.chance(0.3) }
                             : { x: w / 2, y: ht * 1.02, h: ht * 0.98, rot: rr.range(-0.04, 0.04), border: 3, bright: 1.1, contrast: 1.2, flip: rr.chance(0.3) });
        S.copier(cv, { paper: PAPERS[rr.int(0, PAPERS.length - 1)], cell: Math.max(2, w / 70) * r, contrast: 1.35, bias: 0.05, seed: 'eve:' + seed });
      });
    });
    return cv;
  }

  /* an evening with two faces (the market is the art market on a day off, the record store after work) has a picture and a
     postcard line for each; every other evening has one */
  function artKey(type, key) { return type === 'MARKET' && key && ART['MARKET_' + key] ? 'MARKET_' + key : type; }

  /* ---- one scrap ---- */
  function scrap(s, v, day) {
    var t = v.opens ? L('goes') : (v.hours > 0 ? cost(v.hours) : L('instant')), money = v.cost > 0 ? ' · ' + SB.text.money(v.cost) : '', b;
    b = h('button', { type: 'button', class: 'ev-item pz-hl' + (v.ok ? '' : ' is-cant'), data: { fk: 'ev-' + v.id, ev: v.id, tut: 'todo-activity' },
                      aria: { label: v.label + ', ' + t + money + '. ' + v.benefit + (v.note ? ' ' + v.note : '') + (v.ok ? '' : ' ' + (v.why || L('cant'))) },
                      on: {
                        click: function () { press(v); },
                        mouseenter: function () { if (SB.NightClock && v.ok) SB.NightClock.preview(v.hours, b); },
                        focus: function () { if (SB.NightClock && v.ok) SB.NightClock.preview(v.hours, b); },
                        mouseleave: function () { if (SB.NightClock) SB.NightClock.preview(0, b); },
                        blur: function () { if (SB.NightClock) SB.NightClock.preview(0, b); }
                      } }, [
      photo(artKey(v.type, v.key), day + ':' + v.id, 84, 68),
      h('span', { class: 'ev-txt' }, [
        h('span', { class: 'ev-label', text: v.label }),
        h('span', { class: 'ev-benefit', text: v.benefit }),
        v.note ? h('span', { class: 'ev-note', text: v.note }) : null,
        !v.ok && v.why ? h('span', { class: 'ev-why', text: v.why }) : null
      ]),
      h('span', { class: 'ev-cost', text: t + money })
    ]);
    return b;
  }


  /* ---- FOR THE SHOW: each show's own jobs, done on the spot ---- */
  function txt(k, c) { return SB.text.label('ui.evening.' + k, c); }
  /* the calendar day the week screen counts from (SB.Week / state.clock.week * 7 + the cursor's day): s.clock.day reads 0
     while the week is closing, which made every show look days further off */
  function calDay(s) {
    var c = s.clock || {};
    return (c.week || 0) * 7 + (c.phase === 'PLAY' && c.cursor ? c.cursor.dayIdx || 0 : 0);
  }
  function dayWord(show, today) {
    var n = show.day - today;
    return n <= 0 ? txt('today') : (n === 1 ? txt('tomorrow') : txt('inDays', { n: n }));
  }
  function selOf(j) { return sel[j.id] || (sel[j.id] = {}); }
  /* the options a row has picked, in the shape Week.doNow takes (the same values the show card offers) */
  function optsFor(j) {
    var o = {}, m = j.opt, c = selOf(j), cfg = SB.Config;
    if (j.type === 'MAKE_FLYER') { o.effort = c.effort || (cfg.USUAL && cfg.USUAL.effort) || 'STANDARD'; return o; }
    if (!m || !m.choices) return o;
    if (m.kind === 'PUSH') o.opt = c.opt === undefined || c.opt === 'free' ? null : c.opt;
    else o.opt = c.opt || m.chosen || (j.type === 'PRINT' ? (cfg.USUAL && cfg.USUAL.print) || 'USUAL' : 'PAPER');
    return o;
  }
  function pickers(j, o) {
    var out = [], m = j.opt, c = selOf(j), cfg = SB.Config, keys;
    function group(label, items, on) {
      return h('div', { class: 'td-opts', role: 'group', aria: { label: label } }, [h('span', { class: 'td-optk', text: label })].concat(items.map(function (it) {
        var onNow = on === it.key;
        return h('button', { type: 'button', class: 'td-opt pz-hl' + (onNow ? ' is-on' : ''), disabled: it.enabled === false, aria: { pressed: onNow ? 'true' : 'false' },
                             data: { fk: 'td-o-' + j.id + '-' + it.key }, text: it.text,
                             on: { click: function () { c[it.field] = it.key; redraw(); } } });
      })));
    }
    if (j.type === 'MAKE_FLYER' && cfg.FLYER && cfg.FLYER.HOURS) {
      keys = Object.keys(cfg.FLYER.HOURS);
      out.push(group(txt('effort'), keys.map(function (k) {
        return { key: k, field: 'effort', text: SB.text.label('effort.' + k).toUpperCase() + ' · ' + cost(cfg.FLYER.HOURS[k]) };
      }), o.effort));
      out.push(h('p', { class: 'td-hint', text: txt('effortHint') }));
    } else if (m && m.choices && m.choices.length) {
      out.push(group(m.kind === 'PUSH' ? txt('how') : txt('run'),
        (m.kind === 'PUSH' ? [{ key: 'free', field: 'opt', text: txt('free') }] : []).concat(m.choices.map(function (x) {
          return { key: x.key, field: 'opt', text: x.label, enabled: x.enabled };
        })), m.kind === 'PUSH' ? (o.opt || 'free') : o.opt));
    }
    return out;
  }
  function lateInk(s) { return safe(function () { return SB.Clock && SB.Clock.hot ? SB.Clock.hot(s) : null; }, null); }


  /* ---- the flyer walk, picked without a screen (round 4, Q5) ---- */
  /* the routes ticked when the row first draws: as many, in list order, as the hours hold. `routes` is [{ id, hours, ok? }]
     (ok === false: it cannot be done tonight for a reason other than the hours, so it is never ticked); the first route
     that does not fit ends the pick, so the walk is the top of the list, not whatever happens to be small. -> the ids. */
  function walkPlan(routes, hoursLeft) {
    var out = [], used = 0, i, r;
    for (i = 0; i < (routes || []).length; i++) {
      r = routes[i];
      if (!r || r.ok === false) continue;
      if (used + (r.hours || 0) > (hoursLeft || 0) + EPS) break;
      used += r.hours || 0; out.push(r.id);
    }
    return out;
  }
  /* what a walk of `hours` does to tonight: does it fit (with the stay-up hour), and how much of it is past the night */
  function walkCheck(hours, left, stayLeft) {
    return { fits: hours <= (left || 0) + (stayLeft || 0) + EPS, overtime: Math.max(0, Math.round((hours - (left || 0)) * 100) / 100) };
  }
  /* the hours the default pick may use: what is left tonight, and the stay-up hour only once it has been started */
  function walkBudget(t) {
    var st = (t && t.stay) || {};
    return Math.max(0, (t && t.left) || 0) + ((st.used || 0) > 0 ? (st.left || 0) : 0);
  }
  /* a route's name for its tick: the job's label without the verb ("around Palafox", "again around Palafox") */
  function routeName(label) {
    var n = String(label || '').replace(/^put up flyers\s*/i, '');
    return n ? n.charAt(0).toUpperCase() + n.slice(1) : String(label || '');
  }
  function isLate(s, j) {
    return !j.waiting && j.windowState !== 'EARLY' && j.windowState !== 'DONE' && j.due != null && (j.windowState === 'LATE' || j.due < calDay(s));
  }
  function overLine(n) { return txt('over', { n: cost(n).toLowerCase() }); }
  function previewOn(b, hrs, ok) {
    return { mouseenter: function () { if (SB.NightClock && ok) SB.NightClock.preview(hrs, b()); },
             focus: function () { if (SB.NightClock && ok) SB.NightClock.preview(hrs, b()); },
             mouseleave: function () { if (SB.NightClock) SB.NightClock.preview(0, b()); },
             blur: function () { if (SB.NightClock) SB.NightClock.preview(0, b()); } };
  }

  /* ---- ONE ROW: PUT UP FLYERS. a tick for each route, one button that walks the ticked ones ---- */
  function walkRow(s, runs, show, showId) {
    var t = safe(function () { return SB.Week.tonight(s); }, null), left = t ? t.left : 0, stayLeft = t && t.stay ? t.stay.left : 0,
        rows = runs.map(function (j) {
          var o = {}, can = safe(function () { return SB.Week.canDoNow(s, j.id, o); }, null),
              hrs = can && typeof can.hours === 'number' ? can.hours : (j.tonight && j.tonight.hours) || j.hours || 0,
              tick = !!can && (can.ok || can.code === 'NO_TIME');
          return { j: j, can: can, hours: hrs, tickable: tick, name: routeName(j.label || j.type),
                   why: tick ? '' : (safe(function () { return SB.Clock.why(can); }, '') || (j.tonight && j.tonight.why) || L('cant')) };
        }),
        plan = walkPlan(rows.filter(function (r) { return r.tickable; }).map(function (r) { return { id: r.j.id, hours: r.hours }; }), walkBudget(t)),
        mine = walkSel[showId], on = {}, hours = 0, chosen, late, ck, by, reach, btn, why = '', over = 0, fit, firstId;
    (mine ? mine : plan).forEach(function (id) { on[id] = true; });
    rows.forEach(function (r) { r.on = !!on[r.j.id] && r.tickable; if (r.on) hours += r.hours; });
    hours = Math.round(hours * 100) / 100;
    chosen = rows.filter(function (r) { return r.on; });
    firstId = (chosen[0] || rows[0]).j.id;
    ck = walkCheck(hours, left, stayLeft); over = ck.fits ? ck.overtime : 0;
    if (!chosen.length) why = txt('walkFirst');
    else if (!ck.fits) why = safe(function () { return SB.Clock.why(SB.Week.fits(s, hours)); }, '') || L('cant');
    late = rows.some(function (r) { return isLate(s, r.j); });
    by = rows.map(function (r) { return r.j; }).filter(function (j) { return j.due != null && !j.waiting; }).sort(function (a, b) { return a.due - b.due; })[0];
    by = by && by.dueLabel ? String(by.dueLabel).toUpperCase() : '';
    reach = (runs.filter(function (j) { return j.reach; })[0] || {}).reach;
    btn = h('button', { type: 'button', class: 'td-do td-walk pz-hl' + (why ? ' is-cant' : ''), disabled: !!why, data: { fk: 'td-walk-' + showId, tut: 'todo-do', 'tut-ref': firstId },
                        aria: { label: txt('walkSay') + ', ' + cost(hours).toLowerCase() + (why ? '. ' + why : '') },
                        text: SB.Clock && SB.Clock.tag ? SB.Clock.tag(txt('walkGo'), hours) : txt('walkGo') + ' · ' + cost(hours),
                        on: Object.assign({ click: function () { walk(s, showId, chosen.map(function (r) { return r.j; })); } }, previewOn(function () { return btn; }, hours, !why)) });
    return h('li', { class: 'td-job td-flyers' + (late ? ' is-late' : '') + (why ? ' is-cant' : ''), data: { tut: 'todo-job', 'tut-ref': rows[0].j.id, job: 'FLYER_RUN' } }, [
      h('div', { class: 'td-top' }, [
        h('span', { class: 'td-name', text: txt('walkTitle') }),
        by ? h('span', { class: 'td-by' + (late ? ' is-late' : ''), style: late && lateInk(s) ? { color: lateInk(s) } : null, text: late ? txt('late', { day: by }) : txt('by', { day: by }) }) : null
      ]),
      reach ? h('p', { class: 'td-reach', text: reach }) : null,
      h('ul', { class: 'td-routes', role: 'group', aria: { label: txt('walkTitle') } }, rows.map(function (r) {
        var b = h('button', { type: 'button', class: 'td-rt pz-hl' + (r.on ? ' is-on' : '') + (r.tickable ? '' : ' is-cant'), role: 'checkbox', disabled: !r.tickable,
                              aria: { checked: r.on ? 'true' : 'false', label: txt(r.on ? 'routeOn' : 'routeOff', { name: r.name, hours: cost(r.hours).toLowerCase() }) + (r.tickable ? '' : '. ' + r.why) },
                              data: { fk: 'td-rt-' + r.j.id }, on: { click: function () { toggleRoute(showId, r.j.id, on, rows); } } }, [
          h('span', { class: 'td-box', 'aria-hidden': 'true', text: r.on ? '✓' : '' }),
          h('span', { class: 'td-rt-name', text: r.name }),
          h('span', { class: 'td-rt-hrs', text: cost(r.hours) })
        ]);
        return h('li', { class: 'td-route' }, [b, r.tickable ? null : h('span', { class: 'td-why', text: r.why })]);
      })),
      h('div', { class: 'td-act' }, [btn, why ? h('span', { class: 'td-why', text: why }) : null]),
      over > 0 ? h('p', { class: 'td-over', text: overLine(over) }) : null
    ]);
  }
  /* a tick is the player's own pick from then on: the row stops re-picking for them */
  function toggleRoute(showId, id, on, rows) {
    var ids = rows.filter(function (r) { return on[r.j.id]; }).map(function (r) { return r.j.id; }), i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1); else ids.push(id);
    walkSel[showId] = rows.map(function (r) { return r.j.id; }).filter(function (x) { return ids.indexOf(x) >= 0; });      // list order
    redraw();
  }
  /* pressing WALK THEM: each ticked route through the same doNow a DO IT press uses, in list order, stopping at the first
     refusal (SB.UI.act has toasted it). One card then walks the town in that order, and says what the whole walk did to
     the crowd guess, from before the first route to after the last. */
  function walk(s, showId, jobs) {
    var before = guessOf(s, showId), lines = [], r, i, after, mv, cur;
    for (i = 0; i < jobs.length; i++) {
      r = SB.UI.act(function (x) { return SB.Week.doNow(x, jobs[i].id, {}); });
      if (!r || r.ok === false) break;
      (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
      lines.push(doneText(r, jobs[i]) || safe(function () { return SB.text.has('strings.show.effect.FLYER_RUN') ? SB.text.label('show.effect.FLYER_RUN') : ''; }, '') || txt('doneLine'));
    }
    if (SB.NightClock) SB.NightClock.preview(0, null);
    delete walkSel[showId];
    if (lines.length) {
      cur = SB.UI.game() || s;
      after = guessOf(cur, showId); mv = before && after ? moveLine(before, after) : '';
      ticked.push({ showId: showId, label: txt('walked'), walk: lines.concat(mv ? [mv] : []) });
      if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    }
    redraw();
  }

  function jobRow(s, j, show) {
    var o = optsFor(j), can = safe(function () { return SB.Week.canDoNow(s, j.id, o); }, null), ok = !!(can && can.ok),
        hrs = can && typeof can.hours === 'number' ? can.hours : (j.tonight && j.tonight.hours) || j.hours || 0,
        waiting = !!j.waiting,        // not possible yet: no due day, never late (it shows what it waits on)
        late = !waiting && j.windowState !== 'EARLY' && j.windowState !== 'DONE' && j.due != null && (j.windowState === 'LATE' || j.due < calDay(s)),
        why = ok ? '' : (j.type === 'DEBRIEF' && show && show.status !== 'PLAYED' ? txt('afterShow') : (safe(function () { return SB.Clock.why(can); }, '') || (j.tonight && j.tonight.why) || L('cant'))),
        money = ok && can.cost > 0 ? ' · ' + SB.text.money(can.cost) : '', by = j.dueLabel && !waiting ? String(j.dueLabel).toUpperCase() : '',
        name = j.label || j.type, addr = null, btn, mat = null, row;
    if (j.type === 'ADDRESS_RUN' && SB.Outreach) {
      addr = safe(function () { var n = SB.Outreach.size(s); return n > 0 ? txt('addresses', { n: n, h: cost(SB.Outreach.hours(s)).toLowerCase() }) : txt('noAddresses'); }, null);
      if (SB.Outreach.hours && ok !== false) hrs = hrs || safe(function () { return SB.Outreach.hours(s); }, 0);
    }
    btn = h('button', { type: 'button', class: 'td-do pz-hl' + (ok ? '' : ' is-cant'), disabled: !ok, data: { fk: 'td-do-' + j.id, tut: 'todo-do', 'tut-ref': j.id },
                        aria: { label: name + ', ' + cost(hrs).toLowerCase() + money + (ok ? '' : '. ' + why) },
                        text: SB.Clock && SB.Clock.tag ? SB.Clock.tag(txt('doIt'), hrs) + money : txt('doIt') + ' · ' + cost(hrs) + money,
                        on: { click: function () { doJob(s, j, show, o); },
                              mouseenter: function () { if (SB.NightClock && ok) SB.NightClock.preview(hrs, btn); },
                              focus: function () { if (SB.NightClock && ok) SB.NightClock.preview(hrs, btn); },
                              mouseleave: function () { if (SB.NightClock) SB.NightClock.preview(0, btn); },
                              blur: function () { if (SB.NightClock) SB.NightClock.preview(0, btn); } } });
    /* the flyer says what each button does (round 4, G6): the craft mat, or the quick layout that DO IT used to be */
    if (j.type === 'MAKE_FLYER') {
      btn = h('button', { type: 'button', class: 'td-do td-lay pz-hl' + (ok ? '' : ' is-cant'), disabled: !ok, data: { fk: 'td-do-' + j.id, tut: 'todo-do', 'tut-ref': j.id },
                          aria: { label: txt('layOut') + ', ' + cost(hrs).toLowerCase() + money + (ok ? '' : '. ' + why) },
                          text: SB.Clock && SB.Clock.tag ? SB.Clock.tag(txt('layOut'), hrs) + money : txt('layOut') + ' · ' + cost(hrs) + money,
                          on: Object.assign({ click: function () { doJob(s, j, show, o); } }, previewOn(function () { return btn; }, hrs, ok)) });
      mat = h('button', { type: 'button', class: 'td-do td-mat pz-hl' + (j.waiting ? ' is-cant' : ''), disabled: !!j.waiting, data: { fk: 'td-mat-' + j.id, tut: 'todo-mat', 'tut-ref': j.id },
                          aria: { label: txt('matSay') }, text: txt('matGo'),
                          on: { click: function () { var sid = j.showId || (show && show.id) || ''; if (closeFn) closeFn(); SB.UI.go('flyerdesk', { showId: sid }); } } });
    }
    row = h('li', { class: 'td-job' + (late ? ' is-late' : '') + (ok ? '' : ' is-cant'), data: { tut: 'todo-job', 'tut-ref': j.id, job: j.type } }, [
      h('div', { class: 'td-top' }, [
        h('span', { class: 'td-name', text: name }),
        by ? h('span', { class: 'td-by' + (late ? ' is-late' : ''), style: late && lateInk(s) ? { color: lateInk(s) } : null, text: late ? txt('late', { day: by }) : txt('by', { day: by }) }) : null
      ]),
      j.reach ? h('p', { class: 'td-reach', text: j.reach }) : null,
      addr ? h('p', { class: 'td-addr', text: addr }) : null,
      pickers(j, o),
      h('div', { class: 'td-act' }, [mat, btn, ok ? null : h('span', { class: 'td-why', text: why })]),
      ok && can.overtime > 0 ? h('p', { class: 'td-over', text: overLine(can.overtime) }) : null
    ]);
    return row;
  }
  function tickedRow(t) {
    if (t.walk) return h('li', { class: 'td-job td-ticked td-walked' }, [h('span', { class: 'td-tick', 'aria-hidden': 'true', text: '✓' }),
      h('span', { class: 'td-name', text: t.label }), h('ul', { class: 'td-walk-lines' }, t.walk.map(function (l) { return h('li', { class: 'td-line', text: l }); }))]);
    return h('li', { class: 'td-job td-ticked' }, [h('span', { class: 'td-tick', 'aria-hidden': 'true', text: '✓' }),
      h('span', { class: 'td-name', text: txt('ticked', { label: t.label }) }), t.line ? h('span', { class: 'td-line', text: t.line }) : null]);
  }
  /* a show's rows: every job its own, except the flyer routes, which are one row where the first of them stood */
  function rowsOf(s, blk, show) {
    var runs = blk.jobs.filter(function (j) { return j.type === 'FLYER_RUN'; }), placed = false, out = [];
    blk.jobs.forEach(function (j) {
      if (j.type !== 'FLYER_RUN') { out.push(jobRow(s, j, show)); return; }
      if (!placed) { placed = true; out.push(walkRow(s, runs, show, blk.showId)); }
    });
    return out;
  }
  function showBlock(s, blk) {
    var show = s.shows && s.shows[blk.showId], mine = ticked.filter(function (t) { return t.showId === blk.showId; });
    return h('section', { class: 'td-show', data: { show: blk.showId }, aria: { label: blk.title } }, [
      h('h3', { class: 'td-head' }, [h('span', { class: 'td-title', text: blk.title }),
        h('span', { class: 'td-out', text: show ? dayWord(show, calDay(s)) : '' })]),
      /* the ways to spread the flyer are picked on their own sheet (js/ui/wordout.js) once it is made */
      show && show.promo && show.promo.flyer && SB.UI.wordOut ? h('button', { type: 'button', class: 'td-wo pz-hl', data: { fk: 'td-wo-' + blk.showId },
        text: SB.text.label('ui.wordout.open'), on: { click: function () { if (closeFn) closeFn(); SB.UI.wordOut.open(blk.showId); } } }) : null,
      h('ul', { class: 'td-list' }, mine.map(tickedRow).concat(rowsOf(s, blk, show)))
    ]);
  }
  function showPart(s) {
    var blocks = safe(function () { return SB.Jobs && SB.Jobs.todo ? SB.Jobs.todo(s) : []; }, []) || [];
    return h('div', { class: 'td-part' }, [h('h3', { class: 'ev-k', text: txt('forShow') }),
      blocks.length ? blocks.map(function (b) { return showBlock(s, b); }) : h('p', { class: 'td-none', text: txt('noShows') })]);
  }
  function guessOf(s, id) {
    var g = id ? safe(function () { return SB.Forecast && SB.Forecast.guess ? SB.Forecast.guess(s, id) : null; }, null) : null;
    return g && typeof g.lo === 'number' && typeof g.hi === 'number' ? g : null;
  }
  /* what a job did to the crowd guess, in people; '' when the guess did not move (the job's own line says what it did) */
  function moveLine(a, b) {
    var n = Math.round(((b.lo + b.hi) - (a.lo + a.hi)) / 2);
    if (n <= 0) return '';
    return txt(n === 1 ? 'movedOne' : 'moved', { n: n, lo: b.lo, hi: b.hi });
  }
  /* the job's own result line: the one the engine wrote when it was done ("250 flyers, printed..."), whoever did it */
  function doneText(r, j) {
    var out = '';
    (r && r.records || []).forEach(function (x) {
      if (!out && x && (x.t === 'JOB_DONE' || x.t === 'HELPER_REPORT') && (!x.jobId || x.jobId === j.id) && x.text) out = String(x.text);
    });
    return out;
  }
  /* what to say under a ticked job: its own line, then what it did to the crowd guess when it moved it */
  function tickLine(r, j, before, after) {
    var own = doneText(r, j), mv = before && after ? moveLine(before, after) : '', eff = '';
    if (!own) eff = safe(function () { return SB.text.has('strings.show.effect.' + j.type) ? SB.text.label('show.effect.' + j.type) : ''; }, '');
    return [own || eff || txt('doneLine'), mv].filter(Boolean).join(' ');
  }
  function doJob(s, j, show, o) {
    var sid = j.showId || (show && show.id) || '', before = guessOf(s, sid), r = SB.UI.act(function (x) { return SB.Week.doNow(x, j.id, o); }), line = '', after;
    if (SB.NightClock) SB.NightClock.preview(0, null);
    if (!r || r.ok === false) { redraw(); return; }
    (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
    after = guessOf(SB.UI.game() || s, sid);
    line = tickLine(r, j, before, after);
    ticked.push({ showId: sid, label: j.label || j.type, line: line });
    if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    /* the flyer is made: the sheet of ways to spread it opens on its own, from here as it does from the craft mat */
    if (j.type === 'MAKE_FLYER' && sid && SB.UI.wordOut && SB.UI.wordOut.afterFlyer) {
      if (closeFn) closeFn();
      SB.UI.wordOut.afterFlyer(sid);
      return;
    }
    redraw();
  }

  function body(s) {
    var list = safe(function () { return SB.Evening.list(s); }, []) || [], t = safe(function () { return SB.Week.tonight(s); }, null),
        feed = list.filter(function (v) { return v.opens; }), rest = list.filter(function (v) { return !v.opens; }),
        lead = rest.filter(function (v) { return v.lead; }),
        home = rest.filter(function (v) { return !v.lead && v.where === 'HOME'; }), out = rest.filter(function (v) { return !v.lead && v.where === 'OUT'; }), day = t ? t.day : 0;
    return h('div', { class: 'ev-body' }, [
      showPart(s),
      h('div', { class: 'td-part' }, [
        h('h3', { class: 'ev-k', text: txt('forYou') }),
        /* the real show in town, first: what the engine marks lead (a show tonight to go and see) */
        lead.length ? h('section', { class: 'td-lead', aria: { label: txt('inTown') } }, [
          h('h4', { class: 'td-sub', text: txt('inTown') }), lead.map(function (v) { return scrap(s, v, day); })]) : null,
        feed.length ? h('div', { class: 'td-feed' }, feed.map(function (v) { return scrap(s, v, day); })) : null,
        h('div', { class: 'ev-cols' }, [
          h('section', { class: 'ev-col', aria: { label: SB.text.label('evening.home') } }, [
            h('h4', { class: 'td-sub', text: SB.text.label('evening.home') }), home.map(function (v) { return scrap(s, v, day); })]),
          h('section', { class: 'ev-col', aria: { label: SB.text.label('evening.out') } }, [
            h('h4', { class: 'td-sub', text: SB.text.label('evening.out') }), out.map(function (v) { return scrap(s, v, day); })])
        ])
      ]),
      h('p', { class: 'ev-left', text: leftLine(t) })
    ]);
  }
  function leftLine(t) {
    var r = t && safe(function () { return SB.Clock && SB.Clock.parts ? SB.Clock.parts(t).rest : ''; }, '');
    return t && t.left > 0 ? (r || L('left', { n: cost(t.left) })) : L('none');
  }

  function redraw() {
    var s = game(), nb, a = document.activeElement, fk = a && a.getAttribute ? a.getAttribute('data-fk') : null, again, t;
    if (!bodyEl || !s) return;
    /* the sheet closes by itself when the night is called or the night is over */
    t = safe(function () { return SB.Week.tonight(s); }, null);
    if (t && (t.called || (openDay != null && t.day !== openDay))) { if (closeFn) closeFn(); return; }
    nb = body(s);
    if (bodyEl.parentNode) bodyEl.parentNode.replaceChild(nb, bodyEl);
    bodyEl = nb;
    /* keep the keyboard on the control it was on (fix list 0.9) */
    if (fk && nb.querySelector) { again = nb.querySelector('[data-fk="' + fk + '"]'); if (again && again.focus) try { again.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
  }

  /* ---- the postcard: what an evening turned up (round 3, B2 b) ---- */
  function nightsWord(list) {
    var w = list.map(function (n) { return SB.time.fmt(n.day, 'dow'); });
    if (w.length < 2) return w[0] || '';
    return L('card.and', { a: w.slice(0, -1).join(', '), b: w[w.length - 1] });
  }
  /* one of a pool of lines, picked from the person's name and the day: the same meeting reads the same every time (G16) */
  function pick(key, name, day, ctx) {
    var pool = SB.Content.ui.evening.card[key], i;
    if (!Array.isArray(pool)) return L('card.' + key, ctx);
    i = SB.rng.make('lead:' + key + ':' + name + ':' + day).int(0, pool.length - 1);
    return SB.text.render(pool[i], ctx, null);
  }
  /* the lead an evening turned up, if any: someone met, nights a room has open, or regulars won */
  function leadOf(c, day) {
    if (!c) return '';
    if (c.met && c.met.name) {
      /* "does sound" only for the help a person offers (strings.evening.role); a musician plays in a band */
      var helps = safe(function () { var r = SB.Content.strings.evening.role, k, o = {}; for (k in r) o[r[k]] = true; return o; }, {}) || {};
      if (c.met.role && helps[c.met.role]) return pick('leadMet', c.met.name, day, { name: c.met.name, role: c.met.role });
      if (c.met.role === 'musician') return pick('leadBand', c.met.name, day, { name: c.met.name });
      return pick('leadMetPlain', c.met.name, day, { name: c.met.name });
    }
    if (c.nights && c.nights.length) return L('card.leadNights', { room: c.nights[0].name, nights: nightsWord(c.nights) });
    if (c.regulars > 1) return L('card.leadRegulars', { n: c.regulars });
    if (c.regulars === 1) return L('card.leadRegular');
    return '';
  }
  /* what a band list reads like: "A", "A and B", "A, B and C" */
  function nameList(names) {
    var w = (names || []).filter(Boolean);
    if (w.length < 2) return w[0] || '';
    return L('card.and', { a: w.slice(0, -1).join(', '), b: w[w.length - 1] });
  }
  function nightOf(day) {
    return SB.time.fmt(day, 'dow') + ' the ' + SB.text.ordinal(SB.time.date(day).d);
  }
  /* the line about the bands you watched is true for each one it names: "marked on your roster" only for bands that are on it
   * (recheck B3: a touring band was called rostered). Bands off the roster are in the notebook. */
  function seenText(seen) {
    var s = game(), on = {}, here = [], away = [], rows;
    rows = safe(function () { return SB.Card.roster(s, null, {}); }, null);
    if (!rows) return L('card.seen', { a: nameList(seen.map(function (x) { return x && x.name; }).filter(Boolean)) });
    rows.forEach(function (r) { on[r.id] = true; });
    seen.forEach(function (x) { if (x && x.name) (on[x.bandId] ? here : away).push(x.name); });
    if (!away.length) return L('card.seen', { a: nameList(here) });
    if (!here.length) return L('card.seenBook', { a: nameList(away) });
    return L('card.seenMixed', { a: nameList(here.concat(away)), b: nameList(here) + (here.length === 1 ? ' is' : ' are') });
  }
  /* every sentence an evening turned up, each its own line, in this order: the bands watched, the person met (their own
     words when they made an offer), the night a booker is not using. -> [{ k, text }] (k is 'seen' | 'met' | 'where' | 'lead') */
  function leadsOf(c, day) {
    var out = [], names, text;
    if (!c) return out;
    names = (c.seen || []).map(function (x) { return x && x.name; }).filter(Boolean);
    if (names.length) out.push({ k: 'seen', text: seenText(c.seen || []) });
    if (c.met && c.met.name && c.met.offer && c.met.offer.line) {
      out.push({ k: 'met', text: L('card.metOffer', { name: c.met.name, line: c.met.offer.line }) });
      out.push({ k: 'where', text: L('card.metOfferWhere') });
    } else {
      text = leadOf(c, day);
      if (text) out.push({ k: 'lead', text: text.charAt(0).toUpperCase() + text.slice(1) });
    }
    return out;
  }
  /* the night a booker is not using: two buttons that act on the spot (SB.Rooms.answerDeal). GOT IT leaves it open to lapse */
  function spareBlock(sp) {
    var slots = { booker: sp.booker || '', night: typeof sp.day === 'number' ? nightOf(sp.day) : '', room: sp.room || '' },
        box = h('div', { class: 'ev-spare', data: { deal: sp.id } }), asked = false;
    function say(text) { SB.UI.clear(box); box.appendChild(h('p', { class: 'ev-post-lead ev-spare-line', data: { lead: 'spare' }, text: text })); }
    function answer(opt) {
      var r;
      if (asked) return;
      asked = true;
      r = SB.UI.act(function (x) { return SB.Rooms.answerDeal(x, sp.id, opt); });
      if (SB.NightClock) safe(function () { SB.NightClock.preview(0, null); });
      if (!r || r.ok === false) {
        /* a refusal is toasted; a night that has gone is put away, anything else can be pressed again */
        if (r && (r.code === 'TAKEN' || r.code === 'INVALID')) SB.UI.clear(box); else asked = false;
        return;
      }
      if (opt === 'PASS') { SB.UI.clear(box); return; }
      if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
      say(r.booked === false && r.held ? (r.text || L('card.spareHeld')) : L('card.spareBooked'));
      redraw();
    }
    box.appendChild(h('p', { class: 'ev-post-lead', data: { lead: 'spare' }, text: L('card.spare', slots) }));
    box.appendChild(h('div', { class: 'ev-spare-btns' }, [
      h('button', { type: 'button', class: 'ev-spare-take pz-hl', data: { fk: 'ev-spare-take' }, text: L('card.spareTake'), aria: { label: L('card.spareTakeSay', slots) },
                    on: { click: function () { answer('TAKE'); } } }),
      h('button', { type: 'button', class: 'ev-spare-no pz-hl', data: { fk: 'ev-spare-no' }, text: L('card.spareNo'), aria: { label: L('card.spareNoSay', slots) },
                    on: { click: function () { answer('PASS'); } } })
    ]));
    return box;
  }
  function closePost() { if (postEl && postEl.parentNode) postEl.parentNode.removeChild(postEl); postEl = null; }
  /* the evenings whose own result line names what it was about (the band dug into, the show gone to): it is the sentence */
  var NAMED = { DIG_BANDS: 1, SHOW: 1 };
  /* the postcard sits over the sheet where the sheet is scrolled to; GOT IT puts it away (and, after an early night, calls it) */
  function postcard(v, r, day, then) {
    var c = r.card, ck = c.type === 'MARKET' && c.key && SB.text.has('ui.evening.card.MARKET_' + c.key) ? 'MARKET_' + c.key : c.type,
        said = SB.text.has('ui.evening.card.' + ck) ? L('card.' + ck) : '', leads = leadsOf(c, day), ok, note = '', over;
    if (NAMED[c.type] && r.text) said = r.text;
    /* done again this week: say it gave half or a quarter (the result line already says so for the named ones) */
    else if (typeof r.factor === 'number' && r.factor < 1) note = safe(function () { return SB.text.label(r.factor >= 0.5 ? 'evening.repeat.halfDone' : 'evening.repeat.quarterDone'); }, '');
    if (!said) said = r.text || '';
    over = (r.records || []).filter(function (x) { return x && x.t === 'OVERTIME' && x.text; }).map(function (x) { return x.text; });
    closePost();
    if (!cardEl) { if (r.text) SB.UI.toast(r.text, 'info'); if (then) then(); return; }
    ok = h('button', { type: 'button', class: 'ev-post-ok pz-hl', data: { fk: 'ev-postcard-ok', tut: 'postcard-ok' }, text: L('card.ok'),
                       on: { click: function () { closePost(); if (then) then(); } } });
    postEl = h('div', { class: 'ev-post-wrap', role: 'group', aria: { label: L('card.label') },
                        style: { top: (cardEl.scrollTop || 0) + 'px', height: (cardEl.clientHeight || 0) ? cardEl.clientHeight + 'px' : null } }, [
      h('div', { class: 'ev-post', data: { type: c.type } }, [
        photo(artKey(c.type, c.key), day + ':' + v.id, 236, 168),
        h('div', { class: 'ev-post-txt' }, [
          said ? h('p', { class: 'ev-post-line', text: said }) : null,
          note ? h('p', { class: 'ev-post-note', text: note }) : null,
          leads.map(function (x) { return h('p', { class: 'ev-post-lead' + (x.k === 'met' ? ' is-quote' : ''), data: { lead: x.k }, text: x.text }); }),
          c.spare && c.spare.id ? spareBlock(c.spare) : null,
          over.length ? h('p', { class: 'ev-post-over', text: over.join(' ') }) : null,
          h('div', { class: 'ev-post-foot' }, [ok])
        ])
      ])
    ]);
    cardEl.appendChild(postEl);
    try { ok.focus({ preventScroll: true }); } catch (e) { /* fine */ }
  }

  /* pressing does it now: a refusal is toasted by SB.UI.act; what came of it is a postcard on the sheet */
  function press(v) {
    var r, day;
    if (v.opens) { if (closeFn) closeFn(); SB.UI.go(v.opens, {}); return; }
    day = safe(function () { return SB.Week.tonight(game()).day; }, 0);
    r = SB.UI.act(function (x) {
      var y = SB.Evening.doIt(x, v.id);
      /* something for yourself: the walkthrough's WORD step ends on it (SB.Tutorial stage FOR_YOU) */
      if (y && y.ok !== false && SB.Tutorial && SB.Tutorial.notify) safe(function () { SB.Tutorial.notify(x, 'FOR_YOU', { id: v.id }); });
      return y;
    });
    if (SB.NightClock) SB.NightClock.preview(0, null);
    if (!r || r.ok === false) return;
    if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    function callIt() {
      if (closeFn) closeFn();
      if (SB.NightClock && SB.NightClock.callNight) SB.NightClock.callNight();
    }
    if (!r.card) {                                  // an engine with no postcard: the old toasts
      if (r.text) SB.UI.toast(r.text, 'info');
      (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
      if (r.callNight) { callIt(); return; }
      redraw();
      return;
    }
    if (r.callNight) { postcard(v, r, day, callIt); return; }
    redraw();
    postcard(v, r, day, null);
  }

  function open() {
    var s = game();
    if (!s || !SB.Evening) return;
    if (closeFn) closeFn();
    sel = {}; ticked = []; walkSel = {};
    openDay = safe(function () { return SB.Week.tonight(s).day; }, null);
    bodyEl = body(s);
    postEl = null;
    closeFn = SB.UI.card(cardEl = h('div', { class: 'ev-card' }, [
      h('button', { type: 'button', class: 'ev-done ev-done--top pz-hl', data: { fk: 'ev-close-top', tut: 'todo-close' }, text: L('close'), on: { click: function () { if (closeFn) closeFn(); } } }),
      h('h2', { class: 'ev-title', text: L('title').toUpperCase() }),
      bodyEl,
      h('div', { class: 'ev-foot' }, [
        h('button', { type: 'button', class: 'ev-done pz-hl', data: { fk: 'ev-close' }, text: L('close'), on: { click: function () { if (closeFn) closeFn(); } } })
      ])
    ]), { label: L('label'), wide: true, onClose: function () { closeFn = null; bodyEl = null; cardEl = null; postEl = null; openDay = null; if (SB.NightClock) SB.NightClock.preview(0, null); } });
  }

  /* the top n things that can be done now with hours left: for the clock's own buttons on an open night (2.6) */
  function quick(n) {
    var s = game(), list = s ? (safe(function () { return SB.Evening.list(s); }, []) || []) : [];
    return list.filter(function (v) { return v.ok && v.hours > 0 && v.type !== 'BED_EARLY'; }).slice(0, n || 2);
  }

  SB.UI.evening = { open: open, redraw: redraw, quick: quick, press: press, util: { walkPlan: walkPlan, walkCheck: walkCheck, walkBudget: walkBudget, routeName: routeName, leadOf: leadOf, leadsOf: leadsOf } };
})(SB);
