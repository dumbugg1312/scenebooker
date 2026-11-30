#!/usr/bin/env node
'use strict';
// tools/sceneshot.js — render cutscene pictures (SB.Scenes) to PNGs from headless Chrome, to look at with your own eyes.
//   node tools/sceneshot.js KITCHEN_FLOOR [HANDS_TIN ...] [--seed s] [--out dir] [--wait ms]  (wait: after the canvases are up, default 2500)   (default dir design/shots/scenes)
// Each key is drawn twice (two seeds, as design/scene-gallery.html does) at 840x525 (the 1200x750 design box x 0.7).
// Marked on top, so you see what the player sees: a red box = the part of the picture a cutscene shows
// (x 155-1045, y 145-605 of the design box); a grey wash over the bottom left = where the caption and speech balloons
// usually sit (key things go elsewhere). Shares tools/shots.js's Chrome lock (one Chrome on the machine at a time).
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const LOCK = path.join(__dirname, '.shots.lock'), STALE_MS = 10 * 60 * 1000, PORT = 9482;
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://127.0.0.1:8792';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let chrome = null, profDir = null, haveLock = false;

const args = process.argv.slice(2), keys = [];
let seed = 'gallery', wait = 2500, out = path.join(ROOT, 'design', 'shots', 'scenes');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--seed') seed = args[++i];
  else if (args[i] === '--wait') wait = parseInt(args[++i], 10) || 2500;
  else if (args[i] === '--out') out = path.resolve(args[++i]);
  else keys.push(args[i]);
}
if (!keys.length) { console.error('usage: node tools/sceneshot.js KEY [KEY...] [--seed s] [--out dir]'); process.exit(2); }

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
  try { if (chrome && chrome.pid) process.kill(chrome.pid, 'SIGKILL'); } catch (e) { /* gone */ }
  if (profDir) { try { cp.spawnSync('pkill', ['-9', '-f', 'user-data-dir=' + profDir]); } catch (e) { /* fine */ } try { fs.rmSync(profDir, { recursive: true, force: true }); } catch (e) { /* fine */ } }
  if (haveLock) { try { fs.rmSync(LOCK, { recursive: true, force: true }); } catch (e) { /* fine */ } haveLock = false; }
}
process.on('exit', cleanup);
['SIGINT', 'SIGTERM', 'SIGHUP'].forEach(sg => process.on(sg, () => { cleanup(); process.exit(130); }));
process.on('uncaughtException', e => { console.error('FAIL ' + (e && e.stack || e)); cleanup(); process.exit(1); });

async function ensureServer() {
  const up = async () => { try { return (await fetch(BASE + '/index.html', { method: 'HEAD' })).ok; } catch (e) { return false; } };
  if (await up()) return;
  const p = cp.spawn('python3', ['-m', 'http.server', '8792', '--bind', '127.0.0.1'], { cwd: ROOT, detached: true, stdio: 'ignore' });
  p.unref();
  for (let i = 0; i < 40; i++) { await sleep(250); if (await up()) return; }
  throw new Error('could not start the preview server at ' + BASE);
}

async function main() {
  await ensureServer();
  await takeLock();
  profDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-scene-'));
  chrome = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + profDir, '--window-size=1000,800',
    '--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
  let tgt = null;
  for (let i = 0; i < 80 && !tgt; i++) { try { tgt = (await (await fetch('http://127.0.0.1:' + PORT + '/json')).json()).find(t => t.type === 'page'); } catch (e) { /* not up */ } if (!tgt) await sleep(250); }
  if (!tgt) throw new Error('Chrome did not start');
  const ws = new WebSocket(tgt.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('devtools socket failed')); });
  let id = 0; const pend = {};
  ws.onmessage = m => { const x = JSON.parse(m.data); if (x.id && pend[x.id]) { pend[x.id](x); delete pend[x.id]; } };
  const send = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const ev = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.result.exceptionDetails) throw new Error((r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description) || JSON.stringify(r.result.exceptionDetails));
    return r.result.result.value;
  };
  await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Page.enable');
  fs.mkdirSync(out, { recursive: true });
  for (const key of keys) {
    await send('Page.navigate', { url: BASE + '/design/scene-gallery.html?keys=' + encodeURIComponent(key) + '&seed=' + encodeURIComponent(seed) });
    await sleep(1500);
    const errs = [];
    const shots = await ev(`(async function () {
      var t0 = Date.now();
      while (Date.now() - t0 < 12000) { if (document.querySelectorAll('canvas').length >= 2) break; await new Promise(function (r) { setTimeout(r, 200); }); }
      await new Promise(function (r) { setTimeout(r, ${wait}); });   /* the cut-outs land and the picture repaints */
      return [].slice.call(document.querySelectorAll('canvas')).slice(0, 2).map(function (cv) {
        var o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height;
        var c = o.getContext('2d'), k = cv.width / 1200;
        c.drawImage(cv, 0, 0);
        c.fillStyle = 'rgba(90,90,90,0.35)'; c.fillRect(155 * k, 440 * k, 560 * k, 165 * k);
        c.strokeStyle = 'red'; c.lineWidth = 2; c.strokeRect(155 * k, 145 * k, 890 * k, 460 * k);
        return o.toDataURL('image/png');
      });
    })()`);
    if (!shots || !shots.length) { console.error('no picture for ' + key); continue; }
    shots.forEach((d, i) => {
      const f = path.join(out, key + '-' + i + '.png');
      fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
      console.log(path.relative(ROOT, f));
    });
    if (errs.length) console.error(errs.join('\n'));
  }
  ws.close();
  cleanup();
}
main().catch(e => { console.error('FAIL ' + (e && e.stack || e)); cleanup(); process.exit(1); });
