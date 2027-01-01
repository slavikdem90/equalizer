// Производительность на настоящей видеокарте (hgpu.mjs — harness без swiftshader): все сцены, три круга. node test/perf.mjs
import { session, done } from './hgpu.mjs';
await session('перф', 'music', async ({ ev, start, sleep }) => {
  await start();
  const n = await ev('views.length'), rows = {};
  const measure = () => ev(`new Promise(r=>{const ts=[];let t0=performance.now();const f=t=>{ts.push(t);if(t-t0<2000)requestAnimationFrame(f);else{const d=ts.slice(1).map((x,i)=>x-ts[i]).sort((a,b)=>a-b);r(JSON.stringify({fps:Math.round(ts.length/2),p95:d[Math.floor(d.length*.95)].toFixed(1),heap:Math.round(performance.memory.usedJSHeapSize/1e6)}))}};requestAnimationFrame(f)})`);
  for (let lap = 0; lap < 3; lap++) for (let i = 0; i < n; i++) {
    const nv = await ev(`(views[${i}].variants||[0]).length`);
    for (let v = 0; v < nv; v++) {
      await ev(`views[${i}].variant=${v}; views[${i}].onVariant&&views[${i}].onVariant(); show(${i})`); await sleep(i === 10 || i === 11 ? 4000 : 1200);
      const k = await ev(`labelOf(views[${i}])`); (rows[k] ||= []).push(JSON.parse(await measure()));
    }
  }
  for (const [k, r] of Object.entries(rows)) console.log(k.padEnd(34), r.map(x => `${String(x.fps).padStart(3)}fps p95 ${x.p95.padStart(5)}ms ${x.heap}MB`).join(' | '));
  console.log('canvas/контексты', await ev('document.querySelectorAll("canvas").length'));
});
done();
