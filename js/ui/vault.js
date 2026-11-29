/* Scene Booker — js/ui/vault.js (2026-11-28)
 * SB.Vault: where a game is kept between visits.
 *
 * Why this exists: a save used to be one string of plain JSON in localStorage. A six-year game is about 3.2 million
 * characters that way, and a browser gives localStorage about 5 MB for the whole site (Safari: about 2.5 million
 * characters), so a long game stopped saving. The same game gzipped is about 360 KB. So:
 *
 *   1. The game is packed with the browser's own gzip (CompressionStream) before it is stored.
 *   2. It is stored in the browser's database (IndexedDB), which is measured in hundreds of megabytes, not five.
 *   3. With no database (blocked, broken, slow to open) the packed game goes in localStorage as text, where a six-year
 *      game is about 480,000 characters. With no gzip either, it is the old plain save.
 *   4. Leaving the page is the one moment there is no time to pack: the plain text goes straight into the database and
 *      into localStorage, and whichever copy is newest is the one that loads.
 *   5. Old saves are read from where they are. The first time one is saved again it moves to the database, and the old
 *      copy is deleted only after the new one has been read back and checked.
 *
 * What is stored
 *   IndexedDB 'scenebooker' v1
 *     saves  { slot, v, at, enc: 'gzip' | 'text', data: ArrayBuffer | string, chars }
 *     index  the line the save list shows (SB.Save.summary), one per slot
 *   localStorage
 *     sb.saves        the save list (unchanged)
 *     sb.save.<slot>  one of:  {"v":3,"state":{...}}            an old save
 *                              {"at":<ms>,"v":3,"state":{...}}  written on the way out of the page
 *                              gz1:<ms>:<base64 of the gzip>    the packed save, when there is no database
 *   The packed text (gz1:...) is also what EXPORT hands the player and what a save file holds.
 *
 * Everything here answers through a callback: packing and the database are not instant. A callback may run before the
 * call returns (nothing to wait for), so callers never depend on the order.
 *
 *   SB.Vault.ready(cb)                       open the store; cb() when the save list is whole
 *   SB.Vault.list()                 -> array the save list (SB.Save.list plus what only the database knows)
 *   SB.Vault.write(slot, state, at, cb)      trim, pack, store. cb({ ok, where, bytes, chars } | { ok: false, why })
 *   SB.Vault.writeNow(slot, state, at) -> bool  leaving the page: store the plain text without waiting
 *   SB.Vault.read(slot, cb)                  cb({ ok, state, at } | { ok: false, why })
 *   SB.Vault.remove(slot, cb)                cb({ ok })
 *   SB.Vault.exportText(state, cb)           cb(text): the packed save (the plain one where it cannot be packed)
 *   SB.Vault.importText(text, cb)            cb({ ok, state } | { ok: false, why }): packed or plain
 *   SB.Vault.pickFile(cb)                    the player picks a save file; cb(its text)
 *   SB.Vault.keep()                          ask the browser not to clear this site's storage on its own
 *   SB.Vault.busy(slot)             -> bool  a write of that slot has not landed yet
 *   SB.Vault.where()                -> 'idb' | 'ls' | null
 */
(function (SB) {
  'use strict';
  var DB = 'scenebooker', STORE = 'saves', META = 'index', SLOT_PREFIX = 'sb.save.', MARK = 'gz1:', OPEN_MS = 3000;
  var db = null, mode = null, waiting = null, busy = {}, pending = {}, newest = {}, mem = {}, asked = false;

  function noop() {}
  function call(cb, a, b) { try { (cb || noop)(a, b); } catch (e) { SB.log('error', 'SB.Vault', String(e && e.message), { stack: e && e.stack }); } }
  function yes(x) { return SB.util.yes(x); }
  function no(why) {
    var code = SB.Enums.REFUSE.INVALID, t = why;
    if (!t) { try { t = SB.text.has('strings.refuse.' + code) ? SB.text.label('refuse.' + code) : code; } catch (e) { t = code; } }
    return SB.util.no(code, t);
  }
  function ls() { try { return (typeof localStorage !== 'undefined' && localStorage) ? localStorage : null; } catch (e) { return null; } }
  function factory() { try { return (typeof indexedDB !== 'undefined' && indexedDB) ? indexedDB : null; } catch (e) { return null; } }
  function stamp(at) { return typeof at === 'number' && at > 0 ? Math.floor(at) : Date.now(); }

  /* ---------------------------------------------------------------- */
  /* packing                                                          */
  /* ---------------------------------------------------------------- */

  function canZip() {
    try {
      return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function' && typeof Blob === 'function' &&
             typeof Response === 'function' && typeof Blob.prototype.stream === 'function' && typeof btoa === 'function' && typeof atob === 'function';
    } catch (e) { return false; }
  }
  function pipe(part, through, as, cb) {
    try {
      new Response(new Blob([part]).stream().pipeThrough(through))[as]().then(function (out) { call(cb, out); }, function () { call(cb, null); });
    } catch (e) { call(cb, null); }
  }
  /** zip(text, cb): cb(ArrayBuffer), or cb(null) where the browser cannot gzip. */
  function zip(text, cb) {
    if (!canZip()) { call(cb, null); return; }
    pipe(text, new CompressionStream('gzip'), 'arrayBuffer', cb);
  }
  /** unzip(buffer, cb): cb(text), or cb(null). */
  function unzip(buf, cb) {
    if (!canZip() || !buf) { call(cb, null); return; }
    pipe(buf, new DecompressionStream('gzip'), 'text', cb);
  }
  function toB64(buf) {
    var b = new Uint8Array(buf), s = '', i;
    for (i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function fromB64(s) {
    var bin = atob(s), n = bin.length, b = new Uint8Array(n), i;
    for (i = 0; i < n; i++) b[i] = bin.charCodeAt(i);
    return b.buffer;
  }
  /* the plain save with the time it was written in front: {"at":<ms>,"v":3,"state":...} */
  function plain(text, at) { return text.charAt(0) === '{' ? '{"at":' + at + ',' + text.slice(1) : text; }
  /* when a stored string was written, without unpacking it: an old save has no time and counts as oldest */
  function atOf(str) {
    var m = typeof str === 'string' ? (/^gz1:(\d+):/.exec(str.slice(0, 40)) || /^\{"at":(\d+),/.exec(str.slice(0, 40))) : null;
    return m ? Number(m[1]) : 0;
  }
  /** unpack(str, cb): cb(the plain save text | null), from the packed text or the plain one. */
  function unpack(str, cb) {
    var m, buf;
    if (typeof str !== 'string' || !str) { call(cb, null); return; }
    str = str.replace(/^\s+|\s+$/g, '');
    m = /^gz1:(\d+):/.exec(str.slice(0, 40));
    if (!m) { call(cb, str); return; }
    try { buf = fromB64(str.slice(m[0].length).replace(/\s+/g, '')); } catch (e) { call(cb, null); return; }
    unzip(buf, cb);
  }

  /* ---------------------------------------------------------------- */
  /* the database                                                     */
  /* ---------------------------------------------------------------- */

  function lost() { try { if (db) db.close(); } catch (e) { /* gone already */ } db = null; mode = null; }

  /* what only the database knows goes into the save list: localStorage cleared, the database kept */
  function gather(d, cb) {
    var req, done = false;
    function end() { if (done) return; done = true; cb(); }
    try {
      req = d.transaction([META], 'readonly').objectStore(META).getAll();
      req.onsuccess = function () {
        (req.result || []).forEach(function (x) { if (x && SB.Save.isSlot(x.slot)) mem[x.slot] = x; });
        end();
      };
      req.onerror = end;
    } catch (e) { end(); }
  }

  function open(cb) {
    var f, req, timer = null, done = false;
    if (mode) { call(cb); return; }
    if (waiting) { waiting.push(cb); return; }
    waiting = [cb];
    function settle(m, d) {
      var w;
      if (done) { if (d) { try { d.close(); } catch (e) { /* fine */ } } return; }
      done = true;
      if (timer) clearTimeout(timer);
      mode = m; db = d || null;
      w = waiting; waiting = null;
      w.forEach(function (x) { call(x); });
    }
    f = factory();
    if (!f) { settle('ls'); return; }
    /* a database that never answers (it has happened in Safari) must not hold the game up */
    timer = setTimeout(function () { SB.log('warn', 'SB.Vault', 'the database did not open: saving to localStorage'); settle('ls'); }, OPEN_MS);
    try {
      req = f.open(DB, 1);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: 'slot' });
        if (!d.objectStoreNames.contains(META)) d.createObjectStore(META, { keyPath: 'slot' });
      };
      req.onsuccess = function () {
        var d = req.result;
        d.onversionchange = lost;
        d.onclose = lost;
        gather(d, function () { settle('idb', d); });
      };
      req.onerror = function () { settle('ls'); };
      req.onblocked = function () { settle('ls'); };
    } catch (e) { settle('ls'); }
  }

  function getRec(slot, cb) {
    var req, done = false;
    function end(r) { if (done) return; done = true; call(cb, r || null); }
    if (mode !== 'idb' || !db) { end(null); return; }
    try {
      req = db.transaction([STORE], 'readonly').objectStore(STORE).get(slot);
      req.onsuccess = function () { end(req.result); };
      req.onerror = function () { end(null); };
    } catch (e) { end(null); }
  }

  function putRec(rec, sum, cb) {
    var tx, done = false;
    function end(ok) { if (done) return; done = true; call(cb, ok); }
    if (mode !== 'idb' || !db) { end(false); return false; }
    try {
      tx = db.transaction([STORE, META], 'readwrite');
      tx.objectStore(STORE).put(rec);
      if (sum) tx.objectStore(META).put(sum);
      tx.oncomplete = function () { end(true); };
      tx.onerror = function () { end(false); };
      tx.onabort = function () { end(false); };
      return true;
    } catch (e) { end(false); return false; }
  }

  function recText(rec, cb) {
    if (!rec) { call(cb, null); return; }
    if (rec.enc === 'gzip') unzip(rec.data, cb);
    else call(cb, typeof rec.data === 'string' ? rec.data : null);
  }

  /* ---------------------------------------------------------------- */
  /* writing                                                          */
  /* ---------------------------------------------------------------- */

  function snapshot(slot, state, at) {
    if (!state || typeof state !== 'object' || !state.clock || !SB.Save.isSlot(slot)) return null;
    try {
      SB.Save.trim(state);
      return { slot: slot, at: stamp(at), text: SB.Save.exportText(state), sum: SB.Save.summary(state, slot, stamp(at)) };
    } catch (e) { SB.log('warn', 'SB.Vault', 'not a game that can be saved: ' + (e && e.message)); return null; }
  }

  /* the old copy in localStorage goes only when the database's copy has been read back whole */
  function retire(job) {
    var l = ls(), raw = null;
    try { raw = l ? l.getItem(SLOT_PREFIX + job.slot) : null; } catch (e) { raw = null; }
    if (!raw) return;
    getRec(job.slot, function (rec) {
      recText(rec, function (text) {
        var cur = null;
        if (text === null || text.length !== (rec && rec.chars)) { SB.log('warn', 'SB.Vault', 'the stored game did not read back whole: the old copy stays'); return; }
        try { cur = l.getItem(SLOT_PREFIX + job.slot); } catch (e) { cur = null; }
        if (cur !== null && atOf(cur) <= rec.at) { try { l.removeItem(SLOT_PREFIX + job.slot); } catch (e2) { /* it stays: harmless */ } }
      });
    });
  }

  function toLocal(job, buf) {
    var l = ls();
    if (!l) return false;
    try { l.setItem(SLOT_PREFIX + job.slot, buf ? MARK + job.at + ':' + toB64(buf) : plain(job.text, job.at)); } catch (e) { return false; }
    return true;
  }

  function finish(job, res) {
    var next = pending[job.slot];
    delete pending[job.slot];
    if (next) run(next); else delete busy[job.slot];
    call(job.cb, res);
  }

  function run(job) {
    busy[job.slot] = true;
    open(function () {
      zip(job.text, function (buf) {
        /* something newer was written while this one was being packed (the page was left): it must not land on top */
        if (newest[job.slot] > job.at) { finish(job, yes({ superseded: true })); return; }
        function local() {
          if (!toLocal(job, buf)) { finish(job, no()); return; }
          mem[job.slot] = job.sum; SB.Save.indexPut(job.sum);
          finish(job, yes({ where: 'ls', bytes: buf ? buf.byteLength : job.text.length, chars: job.text.length, packed: !!buf }));
        }
        if (mode !== 'idb' || !db) { local(); return; }
        putRec({ slot: job.slot, v: SB.SAVE_VERSION, at: job.at, enc: buf ? 'gzip' : 'text', data: buf || job.text, chars: job.text.length }, job.sum, function (ok) {
          if (!ok) { SB.log('warn', 'SB.Vault', 'the database refused the save: trying localStorage'); local(); return; }
          mem[job.slot] = job.sum; SB.Save.indexPut(job.sum);
          retire(job);
          finish(job, yes({ where: 'idb', bytes: buf ? buf.byteLength : job.text.length, chars: job.text.length, packed: !!buf }));
        });
      });
    });
  }

  function write(slot, state, at, cb) {
    var snap = snapshot(slot, state, at), old;
    if (!snap) { call(cb, no()); return; }
    snap.cb = cb;
    if (!(newest[slot] > snap.at)) newest[slot] = snap.at;
    if (busy[slot]) {                          // one write of a slot at a time; of those waiting, only the latest matters
      old = pending[slot]; pending[slot] = snap;
      if (old) call(old.cb, yes({ superseded: true }));
      return;
    }
    run(snap);
  }

  function writeNow(slot, state, at) {
    var snap = snapshot(slot, state, at), l = ls(), ok = false, old;
    if (!snap) return false;
    newest[slot] = snap.at;
    old = pending[slot]; delete pending[slot];
    if (old) call(old.cb, yes({ superseded: true }));
    /* a transaction that has been started is finished by the browser even as the page goes */
    if (putRec({ slot: slot, v: SB.SAVE_VERSION, at: snap.at, enc: 'text', data: snap.text, chars: snap.text.length }, snap.sum, noop)) ok = true;
    if (l) {
      try { l.setItem(SLOT_PREFIX + slot, plain(snap.text, snap.at)); ok = true; } catch (e) { /* too big for localStorage: the database has it */ }
    }
    if (ok) { mem[slot] = snap.sum; SB.Save.indexPut(snap.sum); }
    return ok;
  }

  /* ---------------------------------------------------------------- */
  /* reading                                                          */
  /* ---------------------------------------------------------------- */

  function parse(text) {
    var r = null;
    if (typeof text !== 'string' || !text) return null;
    try { r = SB.Save.importText(text); } catch (e) { r = null; }
    return r && r.ok && r.state ? r.state : null;
  }

  function read(slot, cb) {
    if (!SB.Save.isSlot(slot)) { call(cb, no()); return; }
    open(function () {
      var l = ls(), raw = null;
      try { raw = l ? l.getItem(SLOT_PREFIX + slot) : null; } catch (e) { raw = null; }
      getRec(slot, function (rec) {
        var fromDb = { at: rec ? rec.at || 0 : -1, get: function (k) { recText(rec, k); } },
            fromLs = { at: raw ? atOf(raw) : -1, get: function (k) { unpack(raw, k); } },
            order = fromDb.at >= fromLs.at ? [fromDb, fromLs] : [fromLs, fromDb];
        /* the newest copy; if it will not read, the other one */
        (function next(i) {
          if (i >= order.length || order[i].at < 0) {
            if (i < order.length - 1) { next(i + 1); return; }
            call(cb, no()); return;
          }
          order[i].get(function (text) {
            var state = parse(text);
            if (state) { call(cb, yes({ state: state, at: order[i].at })); return; }
            if (text !== null || order[i].at >= 0) SB.log('warn', 'SB.Vault', 'a copy of ' + slot + ' did not read');
            next(i + 1);
          });
        })(0);
      });
    });
  }

  function remove(slot, cb) {
    if (!SB.Save.isSlot(slot)) { call(cb, no()); return; }
    delete pending[slot]; delete mem[slot];
    open(function () {
      var l = ls(), tx, done = false;
      function end() { if (done) return; done = true; call(cb, yes()); }
      try { if (l) l.removeItem(SLOT_PREFIX + slot); } catch (e) { /* fine */ }
      SB.Save.indexDrop(slot);
      if (mode !== 'idb' || !db) { end(); return; }
      try {
        tx = db.transaction([STORE, META], 'readwrite');
        tx.objectStore(STORE)['delete'](slot); tx.objectStore(META)['delete'](slot);
        tx.oncomplete = end; tx.onerror = end; tx.onabort = end;
      } catch (e) { end(); }
    });
  }

  function list() {
    var out = [], seen = {}, base = [];
    try { base = SB.Save.list(); } catch (e) { base = []; }
    if (!Array.isArray(base)) base = [];
    base.forEach(function (x) { seen[x.slot] = out.length; out.push(x); });
    Object.keys(mem).forEach(function (slot) {
      var x = mem[slot], row = { slot: x.slot, city: x.city, cityName: x.cityName, bookingName: x.bookingName, mentor: x.mentor || null, week: x.week,
                                 savedAt: x.savedAt, v: x.v, dow: x.dow || null, showIn: typeof x.showIn === 'number' ? x.showIn : null };
      if (seen[slot] === undefined) out.push(row);
      else if ((row.savedAt || 0) > (out[seen[slot]].savedAt || 0)) out[seen[slot]] = row;
    });
    return out;
  }

  /* ---------------------------------------------------------------- */
  /* out of the browser and back                                      */
  /* ---------------------------------------------------------------- */

  function exportText(state, cb) {
    var text = '';
    try { text = SB.Save.exportText(state); } catch (e) { call(cb, ''); return; }
    zip(text, function (buf) {
      var out = text;
      if (buf) { try { out = MARK + Date.now() + ':' + toB64(buf); } catch (e) { out = text; } }
      call(cb, out);
    });
  }

  function importText(str, cb) {
    unpack(str, function (text) {
      var state = parse(text);
      call(cb, state ? yes({ state: state }) : no());
    });
  }

  /* Browsers clear a site's storage on their own when the disk is short, and Safari after a stretch of not visiting.
   * Asking for it to be kept is free where it is granted quietly; Firefox asks the player. Asked once, from a click. */
  function keep() {
    var s;
    if (asked) return;
    asked = true;
    try {
      s = typeof navigator !== 'undefined' && navigator.storage;
      if (!s || typeof s.persist !== 'function' || typeof s.persisted !== 'function') return;
      s.persisted().then(function (on) { return on ? true : s.persist(); }).then(function (on) {
        SB.log('info', 'SB.Vault', on ? 'the browser will keep the saves' : 'the browser may clear the saves on its own');
      }, noop);
    } catch (e) { /* no promise, no storage manager: nothing to ask */ }
  }

  /** pickFile(cb): let the player choose a save file; cb(its text). Nothing is called if they back out. */
  function pickFile(cb) {
    var input, reader;
    try {
      input = document.createElement('input');
      input.type = 'file'; input.accept = '.sbsave,.json,.txt,text/plain,application/json';
      input.style.display = 'none';
      input.onchange = function () {
        var f = input.files && input.files[0];
        if (input.parentNode) input.parentNode.removeChild(input);
        if (!f) return;
        reader = new FileReader();
        reader.onload = function () { call(cb, typeof reader.result === 'string' ? reader.result : ''); };
        reader.onerror = function () { call(cb, ''); };
        reader.readAsText(f);
      };
      document.body.appendChild(input);
      input.click();
      /* a cancelled dialog fires no change event: take the input back out now (its files are still read when chosen) */
      if (input.parentNode) input.parentNode.removeChild(input);
    } catch (e) { SB.log('warn', 'SB.Vault', 'no file picker: ' + (e && e.message)); }
  }

  SB.Vault = {
    ready: open, list: list, write: write, writeNow: writeNow, read: read, remove: remove,
    exportText: exportText, importText: importText, pickFile: pickFile, keep: keep,
    busy: function (slot) { return !!busy[slot]; },
    where: function () { return mode; },
    canPack: canZip
  };
})(SB);
