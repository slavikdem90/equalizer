// Киборг: тишина, музыка, громко, оба варианта. node test/cyborg.mjs
import { session, done } from './harness.mjs';
for (const kind of ['quiet', 'music']) await session('киборг ' + kind, kind, async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(cyborg))'); await sleep(9000);
  await shot(`cyborg-${kind}-a.png`); await sleep(2500); await shot(`cyborg-${kind}-b.png`);
  await ev('cyborg.variant = 1; cyborg.onVariant()'); await sleep(2500); await shot(`cyborg-${kind}-bw.png`);
});
done();
