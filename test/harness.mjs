// Прогон эквалайзера в headless Chrome с подменённым микрофоном (Web Audio).
// Пример: node test/bars.mjs — скриншоты падают в test/out/.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import http from 'node:http';
import { join, extname } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname;
export const OUT = join(ROOT, 'test', 'out'); mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  try { const b = readFileSync(join(ROOT, p)); s.setHeader('content-type', TYPES[extname(p)] || 'application/octet-stream'); s.end(b); } catch { s.statusCode = 404; s.end(); } }).listen(0);
const port = srv.address().port;
// kind: 'music' — синтетический бит с басом и пэдом, 'quiet' — только слабый шум
const stub = kind => `(() => {
  const real = window.AudioContext;
  navigator.mediaDevices.getUserMedia = async () => {
    const ac = new real(); await ac.resume();
    const sr = ac.sampleRate, buf = ac.createBuffer(1, sr * 10, sr), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, noise = (Math.random()*2-1) * 0.0008;
      const beat = t % .5, kick = Math.sin(2*Math.PI*55*t) * Math.exp(-beat*9);
      let pad = 0; for (const f of [110,165,220,277,330,440]) for (let h=1; h<=12; h++) if (f*h<12000) pad += Math.sin(2*Math.PI*f*h*t)/(h*h**.3); pad /= 6;
      const hat = (Math.random()*2-1) * Math.exp(-((t+.25)%.5)*30);
      const m = (.5*kick + .2*pad*(.6+.4*Math.sin(t)) + .12*hat) * 0.25;
      d[i] = noise + (${JSON.stringify(kind)} === 'music' ? m : 0);
    }
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
    const dst = ac.createMediaStreamDestination(); s.connect(dst); s.start();
    return dst.stream;
  };
})()`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
export async function session(label, kind, script) {
  const dport = 9300 + Math.floor(Math.random() * 500);
  const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${dport}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'eq-prof-'))}`, '--window-size=1600,900',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--use-fake-ui-for-media-stream', 'about:blank'], { stdio: 'ignore' });
  let tabs; for (let i = 0; i < 60; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.length) break; } catch {} await sleep(150); }
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(), errs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value ?? a.description).join(' ')); };
  const cdp = (method, params = {}) => new Promise(r => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await cdp('Runtime.enable'); await cdp('Page.enable');
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: stub(kind) });
  await cdp('Page.navigate', { url: `http://localhost:${port}/` }); await sleep(1500);
  const ev = async x => (await cdp('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const shot = async n => { const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(OUT, n), Buffer.from(r.result.data, 'base64')); };
  const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  const key = async (k, code, vk) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', { type, key: k, code, windowsVirtualKeyCode: vk }); };
  const start = async () => { await ev('document.fonts.ready.then(()=>1)'); await sleep(200);
    const r = await ev(`(()=>{const b=document.getElementById('start').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); await click(r[0], r[1]);
    for (let i = 0; i < 40 && !(await ev('started')); i++) await sleep(300); };
  await script({ ev, shot, key, start, sleep });
  console.log(`[${label}] ошибки:`, errs.length ? errs : 'нет');
  ws.close(); ch.kill(); await sleep(300);
}
export const done = () => { srv.close(); process.exit(0); };
