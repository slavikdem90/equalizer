// Каждая сцена и вариация: запуск, 2.5 с работы, ошибки. node test/allviews.mjs
import { session, done } from './harness.mjs';
await session('все сцены', 'music', async ({ ev, start, sleep }) => {
  await start();
  const n = await ev('views.length');
  for (let i = 0; i < n; i++) {
    const nv = await ev(`(views[${i}].variants||[0]).length`);
    for (let v = 0; v < nv; v++) {
      await ev(`views[${i}].variant=${v}; views[${i}].onVariant&&views[${i}].onVariant(); show(${i})`); await sleep(2500);
      console.log(await ev(`labelOf(views[${i}])`), 'кадров/с', await ev('new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<1000?requestAnimationFrame(f):r(n)};requestAnimationFrame(f)})'));
    }
  }
});
done();
