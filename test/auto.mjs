// Автосмена сцен: клавиша A включает 30 с, сцена должна смениться сама. node test/auto.mjs
import { session, done } from './harness.mjs';
await session('автосмена', 'music', async ({ ev, key, start, sleep }) => {
  await start(); await ev('show(0)');
  await key('a', 'KeyA', 65); console.log('режим', await ev('auto.sec'), await ev('$("name").textContent'));
  await ev('auto.t = 29.5'); await sleep(5000);
  console.log('сцена после ожидания', await ev('cur'), await ev('views[cur].title'));
  for (let i = 0; i < 4; i++) await key('a', 'KeyA', 65);
  console.log('после 4 нажатий', await ev('auto.sec'), await ev('localStorage.getItem("eq-auto")'));
});
done();
