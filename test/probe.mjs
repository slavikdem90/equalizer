import { spawn } from 'node:child_process'; import http from 'node:http'; import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, extname } from 'node:path';
const ROOT = new URL('..', import.meta.url).pathname;
const srv = http.createServer((q, s) => { const p = q.url.split('?')[0]; try { s.setHeader('content-type', { '.html': 'text/html', '.glb': 'model/gltf-binary' }[extname(p)] || 'application/octet-stream'); s.end(readFileSync(join(ROOT, p))); } catch { s.statusCode = 404; s.end(); } }).listen(0);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dport = 9800 + Math.floor(Math.random() * 100);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${dport}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'eq-probe-'))}`, '--window-size=1000,1000', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank'], { stdio: 'ignore' });
let tabs; for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.length) break; } catch {} await sleep(150); }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
let id = 0; const wait = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { wait.get(m.id)?.(m); wait.delete(m.id); } };
const cdp = (method, params = {}) => new Promise(r => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async x => (await cdp('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.result?.value;
await cdp('Page.navigate', { url: `http://localhost:${srv.address().port}/test/probe.html` });
for (let i = 0; i < 100 && !(await ev('window.ready')); i++) await sleep(300);
if (process.argv[3]) await ev(`classify(${JSON.stringify(process.argv[3])})`);
for (const [name, dir, cx, cy, half] of JSON.parse(process.argv[2])) {
  await ev(`view(${JSON.stringify(dir)}, ${cx}, ${cy}, ${half})`); await sleep(300);
  const r = await cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(ROOT, 'test/out', name), Buffer.from(r.result.data, 'base64'));
}
ws.close(); ch.kill(); srv.close(); process.exit(0);
