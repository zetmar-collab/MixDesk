const { _electron: electron } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

(async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mixdesk-linux-package-'));
  const env = { ...process.env, MIXDESK_TEST_DATA: dir };
  delete env.ELECTRON_RUN_AS_NODE;
  let app;
  try {
    app = await electron.launch({ executablePath: path.resolve(process.argv[2] || 'dist/linux-unpacked/mixdesk'), args: [], env, timeout: 60000 });
    const page = await app.firstWindow();
    await page.locator('#engine-version').filter({ hasText: /\d{4}\.\d{2}\.\d{2}/ }).waitFor({ timeout: 30000 });
    const result = await app.evaluate(async ({ app, BrowserWindow }) => {
      const req = process.mainModule.require.bind(process.mainModule);
      const fs = req('node:fs/promises');
      const path = req('node:path');
      const { createHash } = req('node:crypto');
      const installed = path.join(app.getPath('userData'), 'tools/yt-dlp');
      const expected = (await fs.readFile(path.join(process.resourcesPath, 'licenses/SHA256SUMS-linux'), 'utf8')).split(/\s+/)[0];
      const actual = createHash('sha256').update(await fs.readFile(installed)).digest('hex');
      const prefs = BrowserWindow.getAllWindows()[0].webContents.getLastWebPreferences();
      return { packaged: app.isPackaged, platform: process.platform, hashMatches: expected === actual, mode: (await fs.stat(installed)).mode & 0o777, sandbox: prefs.sandbox, isolation: prefs.contextIsolation, node: prefs.nodeIntegration };
    });
    assert.deepEqual(result, { packaged: true, platform: 'linux', hashMatches: true, mode: 0o700, sandbox: true, isolation: true, node: false });
    assert.equal(await page.title(), 'MixDesk');
    await page.locator('#settings-nav').click();
    await page.locator('#engine-version').filter({ hasText: /\d{4}/ }).waitFor();
    await fs.mkdir('test-results', { recursive: true });
    await page.screenshot({ path: 'test-results/linux-packaged.png' });
    console.log('Linux package passed: starts, renders settings, runs bundled native yt-dlp, matches SHA-256, applies executable permissions and isolates renderer.');
  } finally {
    if (app) await app.close();
    await fs.rm(dir, { recursive: true, force: true });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
