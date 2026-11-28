/* Scene Booker — js/ui/evening.js
 * SB.UI.evening: the rest of tonight (design/spec/12-day-activities.md). One card, opened from the pinned night clock
 * ("things to do") and from the calendar's free notes, with everything SB.Evening offers tonight in two columns, at
 * home and out. Each is a paper scrap with a photocopied picture (a real kit cut-out through the copier's toner pass),
 * what it is, what it does for you and what it takes. Pressing one does it on the spot (user, 2026-11-22: buttons act,
 * never route to the calendar): the hours come off tonight, a toast says what happened, or why not.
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
    forShow: 'FOR THE SHOW', forYou: 'FOR YOU', doIt: 'DO IT', by: 'by {day}', late: 'LATE, by {day}', hrsLeft: '{n} left tonight',
    today: 'tonight', tomorrow: 'tomorrow', inDays: 'in {n} days', daysOut: '{n} days out', noShows: 'No show needs anything from you tonight.',
    addresses: '{n} addresses, about {h}', noAddresses: 'Nobody on the list yet.', free: 'FREE', how: 'How', run: 'Run', effort: 'How sharp',
    ticked: 'done: {label}', doneLine: 'Done tonight.'
  };

  /* what each one is a picture of: kit roles (js/art/cutouts.js), the first that has photos wins */
  var ART = {
    JOURNAL: ['marker', 'envelope'], WORKOUT: ['road'], BED_EARLY: ['bedding', 'asleep'], POST_PAGE: ['handset', 'deskphone'],
    DIG_BANDS: ['cassette'], STICKERS: ['flyer', 'rubberstamp'], SHOW: ['crowd'], OPEN_MIC: ['singguitar', 'mic'],
    DROP_BY: ['storefront', 'house'], MARKET: ['merch', 'storefront'], FRIENDS: ['sitting', 'sofa'], SHIFT: ['carrying']
  };
  var PAPERS = ['canary', 'pink', 'blue', 'green', 'white', 'goldenrod', 'salmon', 'lilac'];

  var closeFn = null, bodyEl = null, sel = {}, ticked = [], openDay = null;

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
      photo(v.type, day + ':' + v.id, 84, 68),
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
    } else if (m && m.choices && m.choices.length) {
      out.push(group(m.kind === 'PUSH' ? txt('how') : txt('run'),
        (m.kind === 'PUSH' ? [{ key: 'free', field: 'opt', text: txt('free') }] : []).concat(m.choices.map(function (x) {
          return { key: x.key, field: 'opt', text: x.label, enabled: x.enabled };
        })), m.kind === 'PUSH' ? (o.opt || 'free') : o.opt));
    }
    return out;
  }
  function lateInk(s) { return safe(function () { return SB.Clock && SB.Clock.hot ? SB.Clock.hot(s) : null; }, null); }

  function jobRow(s, j, show) {
    var o = optsFor(j), can = safe(function () { return SB.Week.canDoNow(s, j.id, o); }, null), ok = !!(can && can.ok),
        hrs = can && typeof can.hours === 'number' ? can.hours : (j.tonight && j.tonight.hours) || j.hours || 0,
        late = j.windowState !== 'EARLY' && j.windowState !== 'DONE' && j.due != null && (j.windowState === 'LATE' || j.due < calDay(s)),
        why = ok ? '' : (safe(function () { return SB.Clock.why(can); }, '') || (j.tonight && j.tonight.why) || L('cant')),
        money = ok && can.cost > 0 ? ' · ' + SB.text.money(can.cost) : '', by = j.dueLabel ? String(j.dueLabel).toUpperCase() : '',
        name = j.label || j.type, addr = null, btn, row;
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
    row = h('li', { class: 'td-job' + (late ? ' is-late' : '') + (ok ? '' : ' is-cant'), data: { tut: 'todo-job', 'tut-ref': j.id, job: j.type } }, [
      h('div', { class: 'td-top' }, [
        h('span', { class: 'td-name', text: name }),
        by ? h('span', { class: 'td-by' + (late ? ' is-late' : ''), style: late && lateInk(s) ? { color: lateInk(s) } : null, text: late ? txt('late', { day: by }) : txt('by', { day: by }) }) : null
      ]),
      j.reach ? h('p', { class: 'td-reach', text: j.reach }) : null,
      addr ? h('p', { class: 'td-addr', text: addr }) : null,
      pickers(j, o),
      h('div', { class: 'td-act' }, [btn, ok ? null : h('span', { class: 'td-why', text: why })])
    ]);
    return row;
  }
  function tickedRow(t) {
    return h('li', { class: 'td-job td-ticked' }, [h('span', { class: 'td-tick', 'aria-hidden': 'true', text: '✓' }),
      h('span', { class: 'td-name', text: txt('ticked', { label: t.label }) }), t.line ? h('span', { class: 'td-line', text: t.line }) : null]);
  }
  function showBlock(s, blk) {
    var show = s.shows && s.shows[blk.showId], mine = ticked.filter(function (t) { return t.showId === blk.showId; });
    return h('section', { class: 'td-show', data: { show: blk.showId }, aria: { label: blk.title } }, [
      h('h3', { class: 'td-head' }, [h('span', { class: 'td-title', text: blk.title }),
        h('span', { class: 'td-out', text: show ? dayWord(show, calDay(s)) : '' })]),
      /* the ways to spread the flyer are picked on their own sheet (js/ui/wordout.js) once it is made */
      show && show.promo && show.promo.flyer && SB.UI.wordOut ? h('button', { type: 'button', class: 'td-wo pz-hl', data: { fk: 'td-wo-' + blk.showId },
        text: SB.text.label('ui.wordout.open'), on: { click: function () { if (closeFn) closeFn(); SB.UI.wordOut.open(blk.showId); } } }) : null,
      h('ul', { class: 'td-list' }, mine.map(tickedRow).concat(blk.jobs.map(function (j) { return jobRow(s, j, show); })))
    ]);
  }
  function showPart(s) {
    var blocks = safe(function () { return SB.Jobs && SB.Jobs.todo ? SB.Jobs.todo(s) : []; }, []) || [];
    return h('div', { class: 'td-part' }, [h('h3', { class: 'ev-k', text: txt('forShow') }),
      blocks.length ? blocks.map(function (b) { return showBlock(s, b); }) : h('p', { class: 'td-none', text: txt('noShows') })]);
  }
  function doJob(s, j, show, o) {
    var r = SB.UI.act(function (x) { return SB.Week.doNow(x, j.id, o); }), line = '';
    if (SB.NightClock) SB.NightClock.preview(0, null);
    if (!r || r.ok === false) { redraw(); return; }
    (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
    line = safe(function () { return SB.text.has('strings.show.effect.' + j.type) ? SB.text.label('show.effect.' + j.type) : ''; }, '');
    ticked.push({ showId: j.showId || (show && show.id) || '', label: j.label || j.type, line: line });
    if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    redraw();
  }

  function body(s) {
    var list = safe(function () { return SB.Evening.list(s); }, []) || [], t = safe(function () { return SB.Week.tonight(s); }, null),
        feed = list.filter(function (v) { return v.opens; }), rest = list.filter(function (v) { return !v.opens; }),
        home = rest.filter(function (v) { return v.where === 'HOME'; }), out = rest.filter(function (v) { return v.where === 'OUT'; }), day = t ? t.day : 0;
    return h('div', { class: 'ev-body' }, [
      showPart(s),
      h('div', { class: 'td-part' }, [
        h('h3', { class: 'ev-k', text: txt('forYou') }),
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

  /* pressing does it now: a refusal is toasted by SB.UI.act; what happened is toasted here */
  function press(v) {
    var r;
    if (v.opens) { if (closeFn) closeFn(); SB.UI.go(v.opens, {}); return; }
    r = SB.UI.act(function (x) {
      var y = SB.Evening.doIt(x, v.id);
      /* something for yourself: the walkthrough's WORD step ends on it (SB.Tutorial stage FOR_YOU) */
      if (y && y.ok !== false && SB.Tutorial && SB.Tutorial.notify) safe(function () { SB.Tutorial.notify(x, 'FOR_YOU', { id: v.id }); });
      return y;
    });
    if (SB.NightClock) SB.NightClock.preview(0, null);
    if (!r || r.ok === false) return;
    if (r.text) SB.UI.toast(r.text, 'info');
    (r.records || []).forEach(function (x) { if (x && x.t === 'OVERTIME' && x.text) SB.UI.toast(x.text, 'info'); });
    if (SB.Sfx && SB.Sfx.play) safe(function () { SB.Sfx.play('stamp'); });
    if (r.callNight) {
      if (closeFn) closeFn();
      if (SB.NightClock && SB.NightClock.callNight) SB.NightClock.callNight();
      return;
    }
    redraw();
  }

  function open() {
    var s = game();
    if (!s || !SB.Evening) return;
    if (closeFn) closeFn();
    sel = {}; ticked = [];
    openDay = safe(function () { return SB.Week.tonight(s).day; }, null);
    bodyEl = body(s);
    closeFn = SB.UI.card(h('div', { class: 'ev-card' }, [
      h('button', { type: 'button', class: 'ev-done ev-done--top pz-hl', data: { fk: 'ev-close-top', tut: 'todo-close' }, text: L('close'), on: { click: function () { if (closeFn) closeFn(); } } }),
      h('h2', { class: 'ev-title', text: L('title').toUpperCase() }),
      bodyEl,
      h('div', { class: 'ev-foot' }, [
        h('button', { type: 'button', class: 'ev-done pz-hl', data: { fk: 'ev-close' }, text: L('close'), on: { click: function () { if (closeFn) closeFn(); } } })
      ])
    ]), { label: L('label'), wide: true, onClose: function () { closeFn = null; bodyEl = null; openDay = null; if (SB.NightClock) SB.NightClock.preview(0, null); } });
  }

  /* the top n things that can be done now with hours left: for the clock's own buttons on an open night (2.6) */
  function quick(n) {
    var s = game(), list = s ? (safe(function () { return SB.Evening.list(s); }, []) || []) : [];
    return list.filter(function (v) { return v.ok && v.hours > 0 && v.type !== 'BED_EARLY'; }).slice(0, n || 2);
  }

  SB.UI.evening = { open: open, redraw: redraw, quick: quick, press: press };
})(SB);
