// Огонь в камине: тишина и музыка. node test/fireplace.mjs
import { session, done } from './harness.mjs';
for (const kind of ['quiet', 'music']) await session('камин ' + kind, kind, async ({ ev, shot, start, sleep }) => {
  await start(); await ev('fire.variant = 2; show(views.indexOf(fire))'); await sleep(4000); await shot(`fireplace-${kind}.png`);
});
done();
