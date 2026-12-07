import { session, done } from './harness.mjs';
await session('космос', 'music', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(space), true)'); await sleep(5000);
  console.log('обычно', await ev('JSON.stringify({boost:+jump.boost.toFixed(2)})')); await shot('space-cruise.png');
  await ev('SENS.set(9)'); await sleep(4000);
  console.log('громко', await ev('JSON.stringify({boost:+jump.boost.toFixed(2)})')); await shot('space-warp.png'); await ev('SENS.set(5)');
});
done();
