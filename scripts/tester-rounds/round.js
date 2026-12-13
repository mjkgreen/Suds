// Runs one simulated tester round against a running app (see docs/tester-rounds/METHOD.md).
//   STAMP=<unique> node scripts/tester-rounds/round.js <round> <outDir> [personaIds...]
// Each persona's steps, screenshots and log.json land in <outDir>/<persona>/.
const { chromium, startTester, h } = require('./harness');
const round = +process.argv[2]; const out = process.argv[3];
const P = require('./personas')(round);
const only = process.argv.slice(4);

const scripts = require(`./scripts-round${round}.js`)(P);
const order = scripts.order || Object.keys(P);

(async () => {
  const b = await chromium.launch();
  for (const id of (only.length ? only : order)) {
    const persona = P[id] || P[id.replace(/-\d+$/, '')];
    const t = await startTester(b, { ...persona, id }, `${out}/${id}`);
    try { await scripts[id](t, persona); } catch (e) { console.log(id, 'ABORTED', e.message.split('\n')[0]); t.log.aborted = e.message; }
    t.save(); await t.ctx.close();
  }
  await b.close();
})();
