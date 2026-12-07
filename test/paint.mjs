import { session, done } from './harness.mjs';
const tag = process.argv[2] || 'now';
await session('краски', 'music', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(paint), true)'); await sleep(12000);
  await shot(`paint-${tag}.png`);
});
done();
