// Новогодний камин: музыка, громко, тишина (свечи должны погаснуть). node test/fireplace.mjs [harness]
import { session, done } from './harness.mjs';
await session('камин', 'music', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('fire.variant = 2; show(views.indexOf(fire))'); await sleep(4000); await shot('fireplace-music.png');
  await ev('blaze.boost = 1; blaze.glow = 1.6'); await sleep(300); await shot('fireplace-loud.png');
});
await session('камин тишина', 'quiet', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('fire.variant = 2; show(views.indexOf(fire))'); await sleep(1500); await shot('fireplace-quiet-early.png');
  await ev('JSON.stringify([...hearth.cl].map(v=>+v.toFixed(2)))').then(v => console.log('свечи через 1.5с', v));
  await sleep(6000); await shot('fireplace-quiet.png');
  await ev('JSON.stringify([[...hearth.cl].map(v=>+v.toFixed(2)), [...hearth.sm].map(v=>+v.toFixed(2)), A.act.toFixed(3)])').then(v => console.log('свечи через 7.5с', v));
});
done();
