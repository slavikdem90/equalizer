// Киборг с принудительно открытым ртом: проверка, что разрез идёт между рядами зубов.
import { session, done } from './harness.mjs';
await session('jaw', 'quiet', async ({ ev, shot, start, sleep }) => {
  await start(); await ev('show(views.indexOf(cyborg))');
  for (let i = 0; i < 60 && !(await ev('!!cyborg.impl')); i++) await sleep(500);
  await sleep(1500); await shot('jaw-closed.png');
  await ev('cyborg.impl.forceJaw = 1'); await sleep(2500); await shot('jaw-open.png');
  console.log('jaw =', await ev('cyborg.impl.jaw'));
});
done();
