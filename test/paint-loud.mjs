import { session, done } from './harness.mjs';
await session('краски громко', 'music', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(paint), true)'); await ev('SENS.set(9)'); await sleep(10000);
  console.log(await ev('JSON.stringify({drops: paint.drops, loud: +(paint.loudNow||0).toFixed(2)})'));
  await shot('paint-loud.png'); await ev('SENS.set(5)');
});
done();
