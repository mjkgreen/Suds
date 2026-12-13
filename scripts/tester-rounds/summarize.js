// node summarize.js <roundDir> <persona> — one line per step.
const [dir, id] = process.argv.slice(2);
for (const s of require(require('path').resolve(dir, id, 'log.json')).steps) {
  if (s.dialog) { console.log('  DIALOG', s.dialog); continue; }
  const r = s.result && !s.result._type ? JSON.stringify(s.result).slice(0, 400) : '';
  const errs = s.consoleErrors.filter(e => !/signup email|503|Failed to send/.test(e)).slice(0, 2).join(' ; ').slice(0, 200);
  console.log(`${s.ok ? 'ok ' : 'ERR'} ${s.name.padEnd(42)} ${s.url.padEnd(28)} ${r} ${s.error ? '!! ' + s.error.slice(0, 120) : ''} ${errs ? 'console: ' + errs : ''}`);
}
