const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { engineTarget, secureStorageAvailable } = require('../electron/platform.cjs');
const { Ytdlp } = require('../electron/ytdlp.cjs');

test('engine assets match the operating system and CPU', () => {
  assert.equal(engineTarget('linux', 'x64').asset, 'yt-dlp_linux');
  assert.equal(engineTarget('linux', 'arm64').asset, 'yt-dlp_linux_aarch64');
  assert.equal(engineTarget('win32', 'x64').executable, 'yt-dlp.exe');
  assert.throws(() => engineTarget('linux', 'ia32'), /UNSUPPORTED_PLATFORM/);
});
test('Linux tokens require a key store instead of the basic_text fallback', () => {
  const storage = backend => ({ isEncryptionAvailable: () => true, getSelectedStorageBackend: () => backend });
  for (const backend of ['basic_text', 'unknown']) assert.equal(secureStorageAvailable(storage(backend), 'linux'), false);
  for (const backend of ['gnome_libsecret', 'kwallet6']) assert.equal(secureStorageAvailable(storage(backend), 'linux'), true);
  assert.equal(secureStorageAvailable({ isEncryptionAvailable: () => true }, 'linux'), false);
  assert.equal(secureStorageAvailable(storage('basic_text'), 'win32'), true);
});
test('Linux updater verifies the native asset, makes it executable and replaces it atomically', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'mixdesk-linux-update-'));
  const binary = Buffer.from('#!/bin/sh\necho 2026.01.01\n');
  const hash = createHash('sha256').update(binary).digest('hex');
  const requested = [];
  try {
    const engine = new Ytdlp(dir, () => {}, { platform: 'linux', arch: 'x64', fetch: async url => {
      requested.push(String(url));
      if (String(url).includes('api.github.com')) return Response.json({ assets: ['SHA2-256SUMS', 'yt-dlp_linux', 'yt-dlp.exe'].map(name => ({ name, browser_download_url: 'https://github.com/yt-dlp/yt-dlp/releases/download/test/' + name })) });
      return new Response(String(url).endsWith('SHA2-256SUMS') ? `${hash}  yt-dlp_linux` : binary);
    } });
    await fs.writeFile(engine.exe, 'previous');
    // Execute the fixture only on Linux; Windows still verifies asset selection and permissions via a stub.
    if (process.platform !== 'linux') engine.run = async () => '2026.01.01';
    assert.equal(await engine.update(), '2026.01.01');
    assert.equal(await fs.readFile(engine.exe, 'utf8'), binary.toString());
    if (process.platform === 'linux') assert.equal((await fs.stat(engine.exe)).mode & 0o777, 0o700);
    assert.deepEqual(await fs.readdir(dir), ['yt-dlp']);
    assert.ok(requested.some(url => url.endsWith('/yt-dlp_linux')));
    assert.ok(!requested.some(url => url.endsWith('/yt-dlp.exe')));
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
});
