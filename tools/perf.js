#!/usr/bin/env node
'use strict';
// tools/perf.js — how fast Scene Booker loads and opens its screens on a slow device, measured in headless Chrome.
//   node tools/perf.js                       a phone (390x844 @3x, CPU slowed 4x) and a laptop (1280x800 @2x, CPU as is)
//   node tools/perf.js --device phone|laptop|lowend   one device (lowend: 360x740 @2x, CPU slowed 6x)
//   node tools/perf.js --url http://127.0.0.1:9493   the server (tools/static.js is started here if it does not answer)
//   node tools/perf.js --json out.json        also write the numbers as JSON
//   node tools/perf.js --trace inbox          also list the style and layout passes of the first visit to that screen, biggest first
//   node tools/perf.js --profile-load         also print the functions that took the most time while the game loaded
//   node tools/perf.js --profile              also print the 40 functions that took the most time on the screens' first visits
// A freeze is the main thread busy for over 50 ms in one go (a 10 ms heartbeat that came late) (the time counts the whole gap).
// What it reports, per device:
//   load      ms from navigation to the game's parts all verified (SB.verify), the bytes fetched, and the main-thread
//             long tasks (over 50 ms) in that time
//   start     ms until the start screen is drawn and the main thread has been quiet for 300 ms
//   screens   for each screen of a bot's week-9 Pensacola game: first visit and second visit, each as ms until quiet,
//             the sum of long tasks and the longest one (a long task is a freeze the player feels)
// One Chrome at a time on the machine (tools/.shots.lock, shared with tools/shots.js). Peak Chrome memory is printed.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const LOCK = path.join(__dirname, '.shots.lock'), STALE_MS = 10 * 60 * 1000;
const PORT = 9483;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const DEVICES = {
  phone:  { width: 390, height: 844, dpr: 3, mobile: true, cpu: 4 },
  lowend: { width: 360, height: 740, dpr: 2, mobile: true, cpu: 6 },
  laptop: { width: 1280, height: 800, dpr: 2, mobile: false, cpu: 1 }
};
const SCREENS = [
  ['desk', '{}'], ['inbox', '{}'], ['shows', '{}'], ['show', '{showId: P.confirmed}'], ['show', '{showId: P.played}'],
  ['bill', '{showId: P.confirmed}'], ['flyerdesk', '{showId: P.confirmed}'], ['money', '{}'], ['notebook', "{page: 'CROWDS'}"],
  ['files', '{}'], ['feed', '{}'], ['settings', '{}'], ['week', '{}']
];

function parseArgs(argv) {
  const a = { url: 'http://127.0.0.1:9493', devices: ['phone', 'laptop'], json: null, profile: false, trace: null, profileLoad: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === '--url') a.url = argv[++i]; else if (x === '--device') a.devices = [argv[++i]]; else if (x === '--json') a.json = argv[++i]; else if (x === '--profile') a.profile = true; else if (x === '--profile-load') a.profileLoad = true; else if (x === '--trace') a.trace = argv[++i];
    else { console.error('unknown option ' + x); process.exit(2); }
  }
  a.devices.forEach(d => { if (!DEVICES[d]) { console.error('no device ' + d); process.exit(2); } });
  return a;
}

let haveLock = false, chrome = null, profDir = null, server = null;
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }
async function takeLock() {
  for (;;) {
    try { fs.mkdirSync(LOCK); fs.writeFileSync(path.join(LOCK, 'owner'), process.pid + ' ' + Date.now()); haveLock = true; return; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      let age = Infinity, pid = 0;
      try { age = Date.now() - fs.statSync(LOCK).mtimeMs; pid = parseInt(fs.readFileSync(path.join(LOCK, 'owner'), 'utf8'), 10) || 0; } catch (e2) { /* gone */ }
      if (age > STALE_MS || (pid && !alive(pid) && age > 3000)) { try { fs.rmSync(LOCK, { recursive: true, force: true }); } catch (e3) { /* retry */ } continue; }
      await sleep(2000);
    }
  }
}
let cleaned = false;
function cleanup() {
  if (cleaned) return; cleaned = true;
  if (chrome && chrome.pid) { try { process.kill(chrome.pid, 'SIGKILL'); } catch (e) { /* gone */ } }
  if (profDir) { try { cp.spawnSync('pkill', ['-9', '-f', 'user-data-dir=' + profDir]); } catch (e) { /* fine */ } try { fs.rmSync(profDir, { recursive: true, force: true }); } catch (e) { /* fine */ } }
  if (haveLock) { try { fs.rmSync(LOCK, { recursive: true, force: true }); } catch (e) { /* fine */ } haveLock = false; }
  if (server) { try { server.close(); } catch (e) { /* fine */ } }
}
process.on('exit', cleanup);
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sg => process.on(sg, () => { cleanup(); process.exit(130); }));

async function ensureServer(base) {
  const up = async () => { try { return (await fetch(base + '/index.html', { method: 'HEAD' })).ok; } catch (e) { return false; } };
  if (await up()) return;
  server = await require('./static.js').start(+new URL(base).port);
}

/* the bot's week-9 game, as save text, with its waiting cutscenes marked seen */
function buildState() {
  const R = require(path.join(ROOT, 'test', 'bots', 'run.js'));
  const checklist = require(path.join(ROOT, 'test', 'bots', 'checklist.js'));
  const r = R.runGame({ seed: 'shots-1', bot: checklist, weeks: 9, city: 'pensacola', text: true });
  if (!r.ok) throw new Error('the bot game failed: ' + (r.error && r.error.message));
  const s = r.state, shows = Object.values(s.shows);
  const played = shows.filter(x => x.status === 'PLAYED').sort((a, b) => a.day - b.day);
  const conf = shows.filter(x => x.status === 'CONFIRMED').sort((a, b) => ((b.bill && b.bill.slots || []).length - (a.bill && a.bill.slots || []).length) || a.day - b.day);
  const pl = played[played.length - 1] || null;
  const P = { played: pl && pl.id, confirmed: conf[0] && conf[0].id,
    band: (pl && pl.bill && pl.bill.slots[0] && pl.bill.slots[0].bandId) || Object.keys(s.bands)[0] };
  const o = JSON.parse(JSON.stringify(s)); let g = 0, n;
  while (g++ < 60 && (n = SB.Chapters.nextCutscene(o))) SB.Chapters.markSeen(o, n.key);
  return { text: JSON.stringify({ v: SB.SAVE_VERSION, state: o }), P };
}

async function launch() {
  profDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-perf-'));
  chrome = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profDir, '--window-size=1280,800',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-extensions', '--disable-background-networking',
    '--disable-sync', '--disable-component-update', '--disable-breakpad', 'about:blank'], { stdio: 'ignore' });
  let tgt = null;
  for (let i = 0; i < 80 && !tgt; i++) { try { tgt = (await (await fetch('http://127.0.0.1:' + PORT + '/json')).json()).find(t => t.type === 'page'); } catch (e) { /* not up */ } if (!tgt) await sleep(250); }
  if (!tgt) throw new Error('Chrome did not start');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('devtools socket failed')); });
  let id = 0; const pend = {}, listeners = [];
  ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id && pend[x.id]) { pend[x.id](x); delete pend[x.id]; } else if (x.method) listeners.forEach(f => f(x)); };
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description) || JSON.stringify(r.result.exceptionDetails));
    return r.result.result.value;
  };
  return { send, ev, ws, listeners };
}

/* page-side: a long-task log that runs from the first byte, and "wait until quiet" */
const EARLY = `(function () {
  /* a heartbeat every 10 ms: a gap over 50 ms is the main thread frozen (a freeze the player feels) */
  window.__lt = []; var prev = performance.now();
  (function f() { var t = performance.now(); if (t - prev > 50) window.__lt.push([prev, t - prev]); prev = t; setTimeout(f, 10); })();
  window.__quiet = function (t0, gap, cap) {
    return new Promise(function (res) {
      var start = performance.now();
      (function tick() {
        var last = t0; window.__lt.forEach(function (x) { if (x[0] + x[1] > last) last = x[0] + x[1]; });
        var imgs = Array.prototype.slice.call(document.images).some(function (m) { return !m.complete; });
        var now = performance.now();
        if ((!imgs && now - last > gap && now - t0 > gap) || now - start > cap) {
          var lt = window.__lt.filter(function (x) { return x[0] + x[1] > t0; });
          res({ ms: Math.round(Math.max(last, t0) - t0), longSum: Math.round(lt.reduce(function (s, x) { return s + x[1]; }, 0)),
                longMax: Math.round(lt.reduce(function (m, x) { return Math.max(m, x[1]); }, 0)), n: lt.length, capped: now - start > cap });
        } else setTimeout(tick, 50);
      })();
    });
  };
})();`;

/* the style passes (UpdateLayoutTree) and layouts of a trace: how long, how many elements, and the script that forced each */
function styleTrace(events) {
  const out = [];
  events.forEach(e => {
    if ((e.name !== 'UpdateLayoutTree' && e.name !== 'Layout') || e.ph !== 'X') return;
    const st = (e.args && e.args.beginData && e.args.beginData.stackTrace) || [];
    const top = st.slice(0, 3).map(f => (f.functionName || '(anon)') + '@' + String(f.url || '').replace(/^.*?\/js\//, '') + ':' + (f.lineNumber + 1)).join(' < ');
    out.push({ name: e.name, ms: Math.round(e.dur / 100) / 10, elements: (e.args && e.args.elementCount) || (e.args && e.args.beginData && e.args.beginData.dirtyObjects) || 0, by: top || '(the frame)' });
  });
  /* what marked the elements for a new style: the reason, the element, and the script line, most often first */
  const why = {};
  events.forEach(e => {
    if (e.name !== 'StyleRecalcInvalidationTracking' && e.name !== 'StyleInvalidatorInvalidationTracking' && e.name !== 'ScheduleStyleInvalidationTracking') return;
    const d = (e.args && e.args.data) || {}, st = d.stackTrace || [];
    const k = e.name.replace('InvalidationTracking', '') + ' | ' + (d.reason || d.invalidationSet && 'set' || '') + ' | ' + (d.nodeName || '') + ' ' + (d.changedClass || d.changedAttribute || d.changedId || d.changedPseudo || '') + ' | ' +
      st.slice(0, 2).map(f => (f.functionName || '(anon)') + '@' + String(f.url || '').replace(/^.*?\/js\//, '') + ':' + (f.lineNumber + 1)).join(' < ');
    why[k] = (why[k] || 0) + 1;
  });
  out.why = Object.entries(why).sort((x, y) => y[1] - x[1]).slice(0, 30);
  return out.sort((x, y) => y.ms - x.ms);
}

async function metrics(send) {
  const r = await send('Performance.getMetrics'); const o = {};
  r.result.metrics.forEach(m => { o[m.name] = m.value; });
  return o;
}

async function runDevice(name, st, a) {
  const D = DEVICES[name];
  const { send, ev, ws, listeners } = await launch();
  await send('Emulation.setDeviceMetricsOverride', { width: D.width, height: D.height, deviceScaleFactor: D.dpr, mobile: D.mobile });
  await send('Emulation.setCPUThrottlingRate', { rate: D.cpu });
  await send('Performance.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: EARLY });
  let bytes = 0, reqs = 0; const byType = {}, urls = {}, sizes = [];
  listeners.push(x => {
    if (x.method === 'Network.requestWillBeSent') urls[x.params.requestId] = x.params.request.url;
    if (x.method === 'Network.loadingFinished') { bytes += x.params.encodedDataLength || 0; reqs++; sizes.push([x.params.encodedDataLength || 0, String(urls[x.params.requestId] || '').replace(a.url + '/', '').slice(0, 70)]); }
    if (x.method === 'Network.responseReceived') { const t = x.params.type || 'Other'; byType[t] = (byType[t] || 0) + 1; }
  });
  const out = { device: name, spec: D };
  if (a.profileLoad) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start'); }
  await send('Page.navigate', { url: a.url + '/index.html?t=' + Date.now() });
  let ok = false;
  for (let i = 0; i < 400 && !ok; i++) {
    await sleep(100);
    ok = await ev("!!(document.readyState === 'complete' && window.SB && SB.verify && !SB.verify(['engine','cities','art','ui']).length && SB.UI && SB.UI.route && SB.UI.route())").catch(() => false);
  }
  if (!ok) throw new Error('the game did not load');
  const nav = await ev("(function () { var n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; })()");
  const q0 = await ev('__quiet(0, 300, 30000)');
  out.load = { domContentLoaded: nav.dcl, loadEvent: nav.load, quietAt: q0.ms, longSum: q0.longSum, longMax: q0.longMax, bytes, reqs, byType: Object.assign({}, byType) };
  out.startRoute = await ev('SB.UI.route()');
  if (a.profileLoad) { await sleep(3000); const pr = await send('Profiler.stop'); out.loadProfile = topFunctions(pr.result.profile).slice(0, 20); }
  out.load.biggest = sizes.slice().sort((x, y) => y[0] - x[0]).slice(0, 12);

  /* the mid-game screens */
  await ev("new Promise(function (res, rej) { SB.Cities.load('pensacola', function (e) { if (e) rej(e); else res(1); }); })");
  await ev('window.__T = ' + JSON.stringify(st.text) + '; window.P = ' + JSON.stringify(st.P) + '; 1');
  await ev(`(async function () {
    var r = SB.Save.importText(window.__T);
    /* a player nine weeks in has met the glossary's words: their notes would open (once each) on top of every screen */
    Object.keys((SB.Content.strings && SB.Content.strings.glossary) || {}).forEach(function (k) { try { SB.Notebook.seeTerm(r.state, k); } catch (e) {} });
    SB.UI.start(r.state);
    for (var i = 0; i < 14; i++) { await new Promise(function (z) { setTimeout(z, 250); });
      var c = document.querySelector('.sy-card .sy-card-go'), k = document.querySelector('.cs-root .cs-skip');
      if (c) c.click(); else if (k) k.click(); else if (i > 3) break; }
    return 1; })()`);
  await ev('__quiet(performance.now(), 400, 20000)');
  out.screens = [];
  if (a.profile) { await send('Profiler.enable'); await send('Profiler.setSamplingInterval', { interval: 500 }); await send('Profiler.start'); }
  for (const pass of [1, 2]) {
    if (pass === 2 && a.profile) { const pr = await send('Profiler.stop'); out.profile = topFunctions(pr.result.profile); out.rawProfile = pr.result.profile; }
    for (const [route, params] of SCREENS) {
      const key = route + (params.includes('P.') ? ':' + /P\.(\w+)/.exec(params)[1] : '');
      if (/P\.(\w+)/.test(params) && !st.P[/P\.(\w+)/.exec(params)[1]]) continue;
      try {
        await ev("(function () { var o = document.querySelector('#overlay'); if (o) while (o.firstChild) o.removeChild(o.firstChild); return 1; })()");
        const tracing = a.trace === key && pass === 1;
        let events = [], traceDone = null;
        if (tracing) {
          traceDone = new Promise(res => listeners.push(x => {
            if (x.method === 'Tracing.dataCollected') events = events.concat(x.params.value);
            if (x.method === 'Tracing.tracingComplete') res();
          }));
          await send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline.stack,disabled-by-default-devtools.timeline.invalidationTracking', transferMode: 'ReportEvents' });
        }
        const m0 = await metrics(send);
        const r = await ev('(function () { var t0 = performance.now(); SB.UI.go(' + JSON.stringify(route) + ', ' + params + '); var sync = performance.now() - t0; return __quiet(t0, 300, 20000).then(function (q) { q.sync = Math.round(sync); q.freeze = Math.round(sync + q.longSum); q.route = SB.UI.route(); return q; }); })()');
        const m1 = await metrics(send);
        if (tracing) {
          await send('Tracing.end'); await traceDone; out.trace = styleTrace(events); out.traceWhy = out.trace.why;
          /* where the page's elements are: each child of body, and the boxes under main with the most */
          out.dom = await ev(`(function () {
            function n(el) { return el.getElementsByTagName('*').length + 1; }
            var o = { total: document.getElementsByTagName('*').length, body: [], big: [] };
            Array.prototype.forEach.call(document.body.children, function (c) { o.body.push([c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + '.' + String(c.className).split(' ').join('.'), n(c), getComputedStyle(c).display]); });
            Array.prototype.forEach.call(document.querySelectorAll('body *'), function (c) { var k = n(c); if (k > 150 && c.children.length > 3) o.big.push([c.tagName.toLowerCase() + '.' + String(c.className.baseVal !== undefined ? c.className.baseVal : c.className).split(' ').slice(0, 2).join('.'), k, c.children.length]); });
            o.big.sort(function (a, b) { return b[1] - a[1]; }); o.big = o.big.slice(0, 25);
            return o; })()`);
        }
        r.layouts = m1.LayoutCount - m0.LayoutCount; r.layoutMs = Math.round((m1.LayoutDuration - m0.LayoutDuration) * 1000);
        r.styleMs = Math.round((m1.RecalcStyleDuration - m0.RecalcStyleDuration) * 1000); r.scriptMs = Math.round((m1.ScriptDuration - m0.ScriptDuration) * 1000);
        r.nodes = m1.Nodes;
        out.screens.push(Object.assign({ screen: key, pass }, r));
      } catch (e) { out.screens.push({ screen: key, pass, error: String(e.message).split('\n')[0] }); }
    }
  }
  out.heapMB = await ev('performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null');
  try { ws.close(); } catch (e) { /* fine */ }
  if (chrome && chrome.pid) { try { process.kill(chrome.pid, 'SIGKILL'); } catch (e) { /* gone */ } }
  cp.spawnSync('pkill', ['-9', '-f', 'user-data-dir=' + profDir]); await sleep(500);
  return out;
}

/* self time per function (name, file:line), the biggest first */
function topFunctions(prof) {
  const by = {}, dt = {}, nodes = {};
  prof.nodes.forEach(n => { nodes[n.id] = n; });
  for (let i = 0; i < prof.samples.length; i++) dt[prof.samples[i]] = (dt[prof.samples[i]] || 0) + (prof.timeDeltas[i + 1] || 0);
  Object.keys(dt).forEach(id => {
    const f = nodes[id].callFrame, k = (f.functionName || '(anon)') + ' ' + (f.url ? f.url.replace(/^.*?\/js\//, 'js/') + ':' + (f.lineNumber + 1) : '');
    by[k] = (by[k] || 0) + dt[id] / 1000;
  });
  return Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, 40).map(([k, v]) => [k, Math.round(v)]);
}

function report(r) {
  const L = r.load;
  console.log('\n== ' + r.device + ' (' + r.spec.width + 'x' + r.spec.height + ' @' + r.spec.dpr + 'x, CPU /' + r.spec.cpu + ')');
  console.log('load: parts ready by ' + L.loadEvent + ' ms (DOM ' + L.domContentLoaded + '), quiet at ' + L.quietAt + ' ms, long tasks ' + L.longSum + ' ms (max ' + L.longMax + '), '
    + L.reqs + ' requests, ' + (L.bytes / 1048576).toFixed(1) + ' MB, start route ' + r.startRoute);
  if (r.loadProfile) { console.log('-- most time while loading (and 3 s after), ms of CPU, self:'); r.loadProfile.forEach(([k, v]) => console.log(String(v).padStart(7) + '  ' + k)); }
  if (L.biggest) console.log('biggest files at load: ' + L.biggest.map(x => x[1] + ' ' + Math.round(x[0] / 1024) + 'K').join(', '));
  const first = r.screens.filter(s => s.pass === 1), second = r.screens.filter(s => s.pass === 2);
  console.log('screen'.padEnd(22) + 'first:  sync freeze  max  | again:  sync freeze  max  | first: layouts layout style script nodes');
  first.forEach(f => {
    const s = second.find(x => x.screen === f.screen) || {};
    const c = x => x.error ? ('ERR ' + x.error).slice(0, 30) : (String(x.sync).padStart(6) + String(x.freeze).padStart(7) + String(Math.max(x.longMax, x.sync)).padStart(6));
    const m = x => x.error ? '' : (String(x.layouts).padStart(8) + String(x.layoutMs).padStart(7) + String(x.styleMs).padStart(6) + String(x.scriptMs).padStart(7) + String(x.nodes).padStart(6));
    console.log(f.screen.padEnd(22) + '      ' + c(f) + '   |        ' + c(s) + '   |       ' + m(f));
  });
  const tot = arr => arr.reduce((t, x) => t + (x.freeze || 0), 0);
  if (r.dom) { console.log('-- elements: ' + r.dom.total); r.dom.body.forEach(x => console.log('   body > ' + x[0].slice(0, 60).padEnd(60) + String(x[1]).padStart(6) + '  ' + x[2])); r.dom.big.forEach(x => console.log('   ' + x[0].slice(0, 60).padEnd(60) + String(x[1]).padStart(6) + ' (' + x[2] + ' children)')); }
  if (r.trace) { console.log('-- style and layout passes on the traced visit (' + r.trace.length + ', ' + Math.round(r.trace.reduce((t, x) => t + x.ms, 0)) + ' ms):'); r.trace.slice(0, 25).forEach(x => console.log(String(x.ms).padStart(8) + '  ' + x.name.padEnd(16) + String(x.elements).padStart(7) + '  ' + x.by));
    if (r.traceWhy) { console.log('-- why elements were restyled (count):'); r.traceWhy.forEach(([k, v]) => console.log(String(v).padStart(7) + '  ' + k.slice(0, 200))); } }
  if (r.profile) { console.log('-- most time, first visits (ms of CPU, self):'); r.profile.forEach(([k, v]) => console.log(String(v).padStart(7) + '  ' + k)); }
  console.log('total freeze: first visits ' + tot(first) + ' ms, again ' + tot(second) + ' ms; JS heap ' + r.heapMB + ' MB');
}

async function main() {
  const a = parseArgs(process.argv.slice(2));
  await ensureServer(a.url);
  const t0 = Date.now(); const st = buildState(); console.error('bot game played in ' + (Date.now() - t0) + ' ms');
  await takeLock();
  let peakKB = 0;
  const sample = () => { try { const o = cp.spawnSync('ps', ['-axo', 'rss=,command=']).stdout.toString(); let t = 0; o.split('\n').forEach(l => { if (profDir && l.includes(profDir)) t += parseInt(l, 10) || 0; }); if (t > peakKB) peakKB = t; } catch (e) { /* fine */ } };
  const sampler = setInterval(sample, 1500);
  const all = [];
  try {
    for (const d of a.devices) { const r = await runDevice(d, st, a); report(r); all.push(r); try { fs.rmSync(profDir, { recursive: true, force: true }); } catch (e) { /* fine */ } }
  } finally { clearInterval(sampler); cleanup(); }
  console.error('peak Chrome RSS ' + Math.round(peakKB / 1024) + ' MB');
  if (a.json) fs.writeFileSync(a.json, JSON.stringify(all.map(r => Object.assign({}, r, { rawProfile: undefined })), null, 1));
  if (a.profile) all.forEach(r => { if (r.rawProfile) fs.writeFileSync(path.join(os.tmpdir(), 'sb-perf-' + r.device + '.cpuprofile'), JSON.stringify(r.rawProfile)); });
  process.exit(0);
}
main().catch(e => { console.error('FAIL ' + (e && e.stack || e)); cleanup(); process.exit(1); });
