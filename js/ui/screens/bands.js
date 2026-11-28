/* Scene Booker — ui/screens/bands.js
 * The band screens (`bands`, `band`) are retired as places to go (design/spec/15-show-flow.md section 14.2): bands are
 * looked into on the phone and read in the notebook. What is left here is the part `listDialog`, which the notebook
 * uses to put someone on the do-not-book list (SB.Harm.add through SB.UI.act).
 */
(function (SB) {
  'use strict';

  SB.Content.ui.bands = {
    dlgTitle: 'Not booking',
    dlgWho: 'Who',
    dlgCondition: 'What would change it',
    dlgWhy: 'Why (only you see this)',
    dlgSave: 'Put them on the list',
    dlgCancel: 'Never mind',
    dlgNobody: 'There is nobody to choose from yet.',
    dlgDone: 'On the list.'
  };

  function L(key, ctx) { return SB.text.label('ui.bands.' + key, ctx); }
  function h(tag, attrs, kids) { return SB.UI.h(tag, attrs, kids); }
  function C() { return SB.UI.C; }
  function game() { return SB.UI.game(); }
  function kit() { return SB.UI.Kit; }

  SB.UI.part('listDialog', function (opts) {
    opts = opts || {};
    var s = game(), people = [], form, whyF, selWho, selCond, whyF = kit().input({ area: true, rows: 3, label: L('dlgWhy'), fk: 'dlg-why', cls: 'sb-listdlg-why' }), why = whyF.field,
        conds = ['BAND_PARTS', 'LOOK_AGAIN', 'TALK_FIRST', 'NO'], who = '', cond = 'NO';
    if (s) {
      try {
        (opts.bandId ? [opts.bandId] : SB.Bands.list(s, { local: true }).slice(0, 80)).forEach(function (bid) {
          var c = SB.Bands.card(s, bid);
          c.members.forEach(function (m) { if (!m.listed && !people.some(function (p) { return p.id === m.personId; })) people.push({ id: m.personId, name: m.name, band: c.name }); });
        });
      } catch (e) { people = []; }
    }
    if (!people.length) return h('div', { class: 'sb-listdlg' }, [h('h2', { text: L('dlgTitle') }), C().Empty({ text: L('dlgNobody') })]);
    who = people[0].id;
    selWho = C().Select({ label: L('dlgWho'), visibleLabel: true, value: who, onChange: function (v) { who = v; },
      options: people.map(function (p) { return { value: p.id, label: p.name + ' · ' + p.band }; }) });
    selCond = C().Select({ label: L('dlgCondition'), visibleLabel: true, value: cond, onChange: function (v) { cond = v; },
      options: conds.map(function (k) { return { value: k, label: SB.text.label('listCondition.' + k) }; }) });
    function save() {
      var r = SB.UI.act(function (st) { return SB.Harm.add(st, who, why.value || '', cond, {}); });
      if (r && r.ok !== false) { SB.UI.toast(L('dlgDone'), 'info'); if (typeof opts.onDone === 'function') opts.onDone(); }
    }
    function cancel() { if (typeof opts.onDone === 'function') opts.onDone(); }
    form = h('div', { class: 'sb-listdlg' }, [
      h('h2', { text: L('dlgTitle') }), selWho, selCond,
      whyF,
      h('div', { class: 'cb-row' }, [kit().button({ label: L('dlgSave'), kind: 'primary', fk: 'dlg-save', on: save }), kit().button({ label: L('dlgCancel'), fk: 'dlg-cancel', on: cancel })])
    ]);
    return form;
  });
})(SB);
