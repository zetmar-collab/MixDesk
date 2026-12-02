const { readdirSync } = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
let failed = false;
for (const dir of ['electron','ui','tests','scripts']) {
  for (const file of readdirSync(dir).filter(name => /\.(cjs|js)$/.test(name))) {
    const result = spawnSync(process.execPath, ['--check',path.join(dir,file)], { encoding:'utf8' });
    if (result.status !== 0) { process.stderr.write(result.stderr); failed = true; }
  }
}
if (failed) process.exitCode = 1;
else console.log('JavaScript syntax checks passed.');
