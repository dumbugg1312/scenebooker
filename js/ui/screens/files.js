/* Scene Booker — ui/screens/files.js (the manila folder close-up; spec 15 section 14.3)
 * Three tabs across the top of the folder, drawn as folder tabs:
 *   SHOWS    every played show, newest first, with its flyer, the night's numbers and the verdict; pressing a row opens
 *            that show's record inside the folder (SB.UI.showRecord) with the pay-out rows under it, and BACK TO THE SHOWS.
 *   LESSONS  the lessons filed from the feed (SB.IRL.learned), grouped by the step of booking they belong to.
 *   PATCHES  every patch from SB.Patches.all: earned ones stitched on, unearned ones as an outline with their hint.
 *   REGULARS the named regulars the player has met (SB.Crowd.known, round 3 B6): their cut-out, name, feed handle, how many
 *            of the player's shows they came to, and when they last came or why they stopped (layout in css/cu-folder.css).
 * The route takes { tab } and remembers the last tab opened. Holds no game rule. Layout: css/files.css (prefix fl-).
 */
(function (SB) {
  'use strict';

  SB.Content.ui.files = {
    title: 'The folder',
    tabs: { shows: 'SHOWS', lessons: 'LESSONS', patches: 'PATCHES', regulars: 'REGULARS' },
    regsHow: 'The people who keep coming to your shows. They post in the feed under the same name, and if one of them stops coming, they text you why.',
    regsNone: 'Nobody you would call a regular yet. Once the same faces come back, the ones at the front of the line go in here.',
    regShows: '{n} of your shows', regShows1: '1 of your shows', regShows0: 'met at the door',
    regCount: '{n} coming to your shows now.', regCountNone: 'None coming to your shows right now.',
    regMet: 'the night isn’t over yet',
    regLast: 'came to your last show', regSince: 'hasn’t been since {month}',
    regList: 'was on your list from the night {room} filled up',
    regGone: { MOVED: 'moved away in {month}', TURNED_AWAY: 'stopped coming in {month} after being left outside twice',
               NOT_MY_BANDS: 'stopped coming in {month} because the bills weren’t for them', BUSY: 'stopped coming in {month} because life got busy' },
    regSay: '{name}, @{handle}. {shows}, {line}.',
    tabsLabel: 'What is in the folder',
    showsNone: 'Nothing in here yet. A show goes in the folder after you settle up.',
    lessonsHow: 'Every lesson you kept from the feed, under the part of booking it belongs to.',
    lessonsNone: 'No lessons yet. Press KEEP IT on a post in the feed or on the ratings, and its lesson lands here.',
    stepNone: 'Press KEEP IT on a post in the feed or on the ratings, and its lesson lands here.',
    keptOn: 'kept {when}', keptOld: 'learned before the feed',
    open: 'Open the record of {when} at {room}',
    back: 'BACK TO THE SHOWS',
    callTally: '{right} of your last {of} calls at the door were right.',
    noRoom: 'no room', calledOff: 'CALLED OFF',
    paid: '{n} paid, {par} is usual', paidNoPar: '{n} paid',
    came: '{n} came, {par} is usual', cameNoPar: '{n} came',
    doorTook: 'the door took {n}', youKept: 'you kept {n}', youLost: 'you lost {n}',
    payHead: 'Where the money went',
    payNone: 'No pay-out was written down for this night.',
    payYou: 'You', payRoom: 'The room', paySound: 'Sound', paySecurity: 'Security', payHost: 'The host', payTouring: 'Touring band',
    payFor: 'Paid', payBand: 'Local band',
    lessonsHead: 'What you learned that night',
    lessonsOnly: 'Nothing came out of this night as a lesson.',
    patchesHow: '{n} of {of} sewn on. A patch with an outline is one you have not earned yet.',
    patchesNone: 'Nothing sewn on yet. A patch goes on the jacket when you earn it.',
    earnedWeek: 'week {n}',
    verdict: { ROUGH: 'ROUGH NIGHT', THIN: 'THIN NIGHT', HELD: 'HELD UP', GOOD: 'GOOD NIGHT', TALKED: 'PEOPLE TALKED', WALL: 'WENT ON THE WALL' }
  };

  var TABS = ['shows', 'lessons', 'patches', 'regulars'], TAB = null;

  function h(t, a, k) { return SB.UI.h(t, a, k); }
  function L(key, ctx) { return SB.text.label('ui.files.' + key, ctx); }
  function safe(fn, fb) { try { var v = fn(); return v === undefined ? fb : v; } catch (e) { SB.log('warn', 'files', String(e && e.message)); return fb; } }
  function num(n) { return typeof n === 'number' && isFinite(n); }
  function money(n) { return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)); }

  function mount(root, params) {
    var openId = null;
    if (params && params.tab && TABS.indexOf(params.tab) >= 0) TAB = params.tab;
    if (!TAB) TAB = TABS[0];

    function render() {
      var s = SB.UI.game(), body;
      SB.UI.clear(root);
      body = TAB === 'shows' ? (openId ? recordSec(s, openId) : showsSec(s)) : (TAB === 'lessons' ? lessonsSec(s) : (TAB === 'regulars' ? regularsSec(s) : patchesSec(s)));
      root.appendChild(h('div', { class: 'sf fl' }, [
        h('h1', { class: 'kt-sr', text: L('title') }),
        h('div', { class: 'fl-tabs', role: 'tablist', aria: { label: L('tabsLabel') } }, TABS.map(function (t) {
          var on = t === TAB;
          return h('button', { type: 'button', role: 'tab', class: 'fl-tab' + (on ? ' is-on' : ''), id: 'fl-tab-' + t, data: { tut: 'fold-tab', 'tut-ref': t },
                               aria: { selected: on ? 'true' : 'false', controls: 'fl-panel' }, text: L('tabs.' + t),
                               on: { click: function () { TAB = t; openId = null; render(); } } });
        })),
        h('div', { class: 'fl-page fl-page--' + TAB, id: 'fl-panel', role: 'tabpanel', aria: { labelledby: 'fl-tab-' + TAB } }, body)
      ]));
    }

    /* ---------------- SHOWS ---------------- */
    function showsSec(s) {
      var past = safe(function () { return SB.Shows.list(s, { status: ['PLAYED', 'CANCELLED'] }); }, []).slice().reverse();
      if (!past.length) return [h('p', { class: 'kt-pencil fl-none', text: L('showsNone') })];
      var ct = SB.Notebook && SB.Notebook.callTally ? safe(function () { return SB.Notebook.callTally(s, 5); }, null) : null;
      return [ct && ct.of > 0 ? h('p', { class: 'kt-pencil fl-calls', text: L('callTally', { right: ct.right, of: ct.of }) }) : null,
        h('ol', { class: 'fl-sheets' }, past.map(function (x, i) { return h('li', null, row(s, x, i)); }))];
    }

    function thumbOf(s, show, w) {
      var P = SB.UI.parts;
      if (!P || !P.flyerThumb || !SB.Jobs || !SB.Jobs.flyerSpec) return null;
      return safe(function () { return P.flyerThumb({ recipe: (show.flyer && show.flyer.recipe) || null, spec: SB.Jobs.flyerSpec(s, show.id) }, w); }, null);
    }

    function row(s, x, i) {
      var show = (s.shows && s.shows[x.id]) || x, r = show.result || null, room = show.roomId && s.rooms ? s.rooms[show.roomId] : null,
          when = safe(function () { return SB.time.fmt(show.day, 'short'); }, ''), roomName = room ? room.name : L('noRoom'),
          bands = ((show.bill && show.bill.slots) || []).map(function (sl) { var b = sl && sl.bandId && s.bands ? s.bands[sl.bandId] : null; return b ? b.name : ''; }).filter(Boolean),
          called = show.status === 'CANCELLED', th = thumbOf(s, show, 96), facts = [], vd = r && r.verdict ? L('verdict.' + r.verdict) : '';
      /* the people who paid, the settle's own count; a record from before it was kept says who came */
      if (r && num(r.paidHeads)) facts.push(r.par && num(r.par.heads) ? L('paid', { n: Math.round(r.paidHeads), par: Math.round(r.par.heads) }) : L('paidNoPar', { n: Math.round(r.paidHeads) }));
      else if (r && num(r.heads)) facts.push(r.par && num(r.par.heads) ? L('came', { n: Math.round(r.heads), par: Math.round(r.par.heads) }) : L('cameNoPar', { n: Math.round(r.heads) }));
      if (r && r.door && num(r.door.gross)) facts.push(L('doorTook', { n: money(r.door.gross) }));
      if (r && num(r.playerNet)) facts.push(r.playerNet < 0 ? L('youLost', { n: money(-r.playerNet) }) : L('youKept', { n: money(r.playerNet) }));
      return h('button', { type: 'button', class: 'fl-row pz-hl' + (called ? ' is-called' : '') + (i % 2 ? ' is-alt' : ''), data: { fk: 'file-' + show.id },
                           aria: { label: L('open', { when: when, room: roomName }) }, on: { click: function () { openId = show.id; render(); } } }, [
        th ? h('span', { class: 'fl-thumb', aria: { hidden: 'true' } }, [th]) : null,
        h('span', { class: 'fl-info' }, [
          h('span', { class: 'fl-when', text: String(when).toUpperCase() }),
          h('span', { class: 'fl-room', text: roomName }),
          bands.length ? h('span', { class: 'fl-bill', text: bands.join(', ') }) : null,
          facts.length ? h('span', { class: 'fl-facts' }, facts.map(function (f) { return h('span', { text: f }); })) : null
        ]),
        called ? h('span', { class: 'fl-stamp is-called', text: L('calledOff') }) : (vd ? h('span', { class: 'fl-stamp is-' + String(r.verdict).toLowerCase(), text: vd }) : null)
      ]);
    }

    /* one show's record, inside the folder */
    function recordSec(s, id) {
      var out = [h('button', { type: 'button', class: 'fl-back pz-hl', data: { fk: 'file-back' }, text: L('back'), on: { click: function () { openId = null; render(); } } })],
          show = s.shows && s.shows[id], r = show && show.result, v, rec = null;
      if (!show) return out;
      if (r && SB.UI.showRecord) {
        v = safe(function () { return SB.Shows.view(s, id); }, null);
        if (v) rec = safe(function () { return SB.UI.showRecord(s, v, {}); }, null);
      }
      if (rec) out.push(rec);
      out.push(payOut(s, show, r));
      out.push(lessonsOf(r));
      return out;
    }

    function payOut(s, show, r) {
      var acc = r && r.accounts, rows = acc && acc.rows ? acc.rows : [], me = r && num(r.playerNet) ? r.playerNet : null;
      function who(x) {
        if (x.bandId && s.bands && s.bands[x.bandId]) return s.bands[x.bandId].name;
        return { ROOM: L('payRoom'), SOUND: L('paySound'), SECURITY: L('paySecurity'), HOST: L('payHost'), TOURING: L('payTouring'), YOU: L('payYou') }[x.who] || String(x.who || '');
      }
      return h('section', { class: 'fl-pay', data: { tut: 'fold-pay' } }, [
        h('h2', { class: 'fl-head', text: L('payHead') }),
        rows.length ? h('ul', { class: 'fl-pay-rows' }, rows.map(function (x) {
          var amt = x.who === 'YOU' && me !== null ? me : x.agreed;
          return h('li', { class: x.who === 'YOU' ? 'is-you' : '' }, [h('span', { text: who(x) }), h('b', { text: money(num(amt) ? amt : 0) })]);
        })) : h('p', { class: 'kt-pencil fl-none', text: L('payNone') })
      ]);
    }

    function lessonsOf(r) {
      var I = SB.Content && SB.Content.irl, keys = r && r.irl && r.irl.lessons ? r.irl.lessons.slice() : [], lines = [];
      if (r && r.irl && r.irl.settle) keys.push(r.irl.settle);
      keys.forEach(function (k) { var t = lineOf(k, I); if (t) lines.push(t); });
      return h('section', { class: 'fl-pay fl-learn' }, [
        h('h2', { class: 'fl-head', text: L('lessonsHead') }),
        lines.length ? h('ul', { class: 'fl-lesson-list' }, lines.map(function (t) { return h('li', { text: t }); })) : h('p', { class: 'kt-pencil fl-none', text: L('lessonsOnly') })
      ]);
    }

    function lineOf(key, I) {
      var i = String(key).indexOf(':'), kind = String(key).slice(0, i), id = String(key).slice(i + 1), c = SB.Content;
      if (kind === 'cause') return I && I.cause && I.cause[id] ? I.cause[id].line : '';
      if (kind === 'settle') return I && I.settle && I.settle[id] ? I.settle[id].line : '';
      if (kind === 'job') return c && c.jobs && c.jobs[id] ? c.jobs[id].why : '';
      return '';
    }

    /* ---------------- LESSONS ---------------- */
    function lessonsSec(s) {
      var I = SB.Content && SB.Content.irl, list = SB.IRL && SB.IRL.learned ? safe(function () { return SB.IRL.learned(s) || []; }, []) : [],
          order = ((I && I.steps) || ['DATE', 'ROOM', 'DEAL', 'BILL', 'CREW', 'ANNOUNCE', 'NIGHT', 'SETTLE']).slice(), by = {}, out = [];
      list.forEach(function (x) {
        var t = lineOf(x.key, I);
        if (!t) return;
        if (order.indexOf(x.step) < 0) order.push(x.step);
        (by[x.step] = by[x.step] || []).push({ text: t, filed: typeof x.filed === 'number' ? x.filed : null });
      });
      out.push(h('p', { class: 'kt-pencil fl-none', text: Object.keys(by).length ? L('lessonsHow') : L('lessonsNone') }));
      out.push(h('div', { class: 'fl-cheats' }, order.map(function (st) {
        var got = by[st] || [];
        got.sort(function (a, b) { return (b.filed === null ? -1 : b.filed) - (a.filed === null ? -1 : a.filed); });
        return h('section', { class: 'fl-cheat' + (got.length ? '' : ' is-empty') }, [
          h('h3', { class: 'fl-step', text: String((I && I.stepLabel && I.stepLabel[st]) || st).toUpperCase() }),
          got.length ? h('ul', null, got.map(function (x) {
            return h('li', null, [h('span', { class: 'fl-lesson', text: x.text }),
              h('span', { class: 'fl-kept', text: x.filed === null ? L('keptOld') : L('keptOn', { when: safe(function () { return SB.time.fmt(x.filed, 'short'); }, '') }) })]);
          })) : h('p', { class: 'fl-empty', text: L('stepNone') })
        ]);
      })));
      return out;
    }

    /* ---------------- PATCHES ---------------- */
    function patchCard(s, card) {
      var out = s && s.director && s.director.cast ? s.director.cast.outgoing : null, p = out && s.people ? s.people[out] : null;
      return safe(function () { return SB.text.render(card, { outgoing: (p && p.first) || 'the last booker' }); }, card);
    }
    function patchesSec(s) {
      var all = SB.Patches && SB.Patches.all ? safe(function () { return SB.Patches.all(s) || []; }, []) : [], shown, n, P = SB.Content && SB.Content.story && SB.Content.story.patches || {};
      shown = all.filter(function (p) { return p.earned || !p.hidden; });
      n = all.filter(function (p) { return p.earned; }).length;
      return [
        h('p', { class: 'kt-pencil fl-none', text: n ? L('patchesHow', { n: n, of: shown.length }) : L('patchesNone') }),
        h('ul', { class: 'fl-patches' }, shown.map(function (p) {
          var w = P[p.id] || {}, name = w.name || String(p.id).toLowerCase().replace(/_/g, ' ');
          return h('li', { class: 'fl-patch' + (p.earned ? ' is-earned' : ' is-faint'), data: { patch: p.id } }, [
            h('span', { class: 'fl-patch-cloth' }, [h('span', { class: 'fl-patch-name', text: String(name).toUpperCase() })]),
            /* the card's slots ({outgoing}: the booker who handed you the scene) are filled, never printed raw */
            p.earned && w.card ? h('span', { class: 'fl-patch-card', text: patchCard(s, w.card) }) : null,
            p.earned && num(p.week) ? h('span', { class: 'fl-kept', text: L('earnedWeek', { n: p.week + 1 }) }) : null,
            !p.earned && w.hint ? h('span', { class: 'fl-patch-hint', text: w.hint }) : null
          ]);
        }))
      ];
    }

    /* ---------------- REGULARS ---------------- */
    function monthOf(day) { return num(day) ? safe(function () { return SB.time.fmt(day, 'month'); }, '') : ''; }
    function regLine(s, e) {
      if (e.gone) return L('regGone.' + (e.gone.why || 'BUSY'), { month: monthOf(e.gone.day) });
      if (!e.missed && !(e.shows > 0)) return L('regMet');
      if (!e.missed) return e.fromList && e.shows === 1 && e.listRoom ? L('regList', { room: e.listRoom }) : L('regLast');
      return L('regSince', { month: monthOf(e.last) });
    }
    function regPic(s, e) {
      var id = e.cut || (SB.Crowd && SB.Crowd.cutOf ? safe(function () { return SB.Crowd.cutOf(s, e.personId); }, null) : null), K = SB.UI.Kit;
      if (!id || !K || !K.photo) return null;
      return safe(function () { return K.photo({ id: id, w: 96, h: 116, paper: e.gone ? 'white' : 'canary', seed: 'reg:' + e.personId, tape: ['top'], cls: 'fl-reg-pic' }); }, null);
    }
    function regularsSec(s) {
      var list = SB.Crowd && SB.Crowd.known ? safe(function () { return SB.Crowd.known(s) || []; }, []) : [];
      if (!list.length) return [h('p', { class: 'kt-pencil fl-none', text: L('regsNone') })];
      var coming = list.filter(function (e) { return !e.gone; }).length;
      return [h('p', { class: 'kt-pencil fl-none', text: L('regsHow') + ' ' + (coming ? L('regCount', { n: coming }) : L('regCountNone')) }),
        h('ul', { class: 'fl-regs' }, list.map(function (e) {
          var p = s.people && s.people[e.personId], name = (p && (p.first || p.nick)) || '', shows = !(e.shows > 0) ? L('regShows0') : (e.shows === 1 ? L('regShows1') : L('regShows', { n: e.shows })), line = regLine(s, e);
          return h('li', { class: 'fl-reg' + (e.gone ? ' is-gone' : ''), data: { reg: e.personId }, aria: { label: L('regSay', { name: name, handle: e.handle || '', shows: shows, line: line }) } }, [
            regPic(s, e),
            h('span', { class: 'fl-reg-info', aria: { hidden: 'true' } }, [
              h('span', { class: 'fl-reg-name', text: name }),
              h('span', { class: 'fl-reg-handle', text: '@' + (e.handle || '') }),
              h('span', { class: 'fl-reg-shows', text: shows }),
              h('span', { class: 'fl-reg-line', text: line })
            ])
          ]);
        }))];
    }

    render();
    return { update: render };
  }

  SB.UI.screen('files', { rail: null, title: 'ui.files.title', full: false, mount: mount });
})(SB);
