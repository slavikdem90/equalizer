import { session, done } from './harness.mjs';
await session('столбцы ЧБ', 'music', async ({ ev, shot, key, start, sleep }) => {
  await start(); await ev('show(views.indexOf(bars), true)');
  if (await ev('bars.variant') !== 1) await key('ArrowUp', 'ArrowUp', 38);
  await sleep(400); console.log(await ev('document.getElementById("name").textContent'));
  await sleep(4000); await shot('bars-bw.png');
  await key('ArrowDown', 'ArrowDown', 40); await sleep(2000); await shot('bars-color.png');
});
done();
