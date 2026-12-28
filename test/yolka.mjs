// Ёлка: тишина, музыка, пик громкости (звезда + салют), оба режима. node test/yolka.mjs [0|1]
import { session, done } from './harness.mjs';
const only = process.argv[2];
for (const v of only ? [+only] : [0, 1]) {
  await session('ёлка тишина ' + v, 'quiet', async ({ ev, shot, start, sleep }) => {
    await start(); await ev(`yolka.variant = ${v}; show(views.indexOf(yolka))`); await sleep(3000); await shot(`yolka-${v}-quiet.png`);
  });
  await session('ёлка музыка ' + v, 'music', async ({ ev, shot, start, sleep }) => {
    await start(); await ev(`yolka.variant = ${v}; show(views.indexOf(yolka))`); await sleep(3000); await shot(`yolka-${v}-music.png`);
    console.log('fps:', await ev('new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<2000)requestAnimationFrame(f);else r(n/2)};requestAnimationFrame(f)})'));
    await ev('yolka.peak()'); await sleep(1700); await shot(`yolka-${v}-peak.png`);
    await sleep(900); await shot(`yolka-${v}-peak2.png`);
    await sleep(4500); await shot(`yolka-${v}-fade.png`);
  });
}
done();
