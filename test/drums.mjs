// Драм-машина: тишина и музыка.
import { session, done } from './harness.mjs';
for (const kind of ['quiet', 'music']) await session('drums ' + kind, kind, async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(drums))'); await sleep(3000);
  for (let i = 0; i < 3; i++) { await shot(`drums-${kind}-${i}.png`); await sleep(kind === 'music' ? 370 : 1000); }
  if (kind === 'music') for (const v of [1, 2]) { await ev(`drums.variant = ${v}`); await sleep(900); await shot(`drums-v${v}.png`); }
});
done();
