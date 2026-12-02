const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { Ytdlp } = require('../electron/ytdlp.cjs');

async function prepareLinux(arch = process.arch) {
  const dir = path.join(__dirname, '../vendor', `linux-${arch}`);
  const engine = new Ytdlp(dir, () => {}, { platform: 'linux', arch });
  // Validate the downloaded executable on the same architecture before bundling it.
  if (process.platform !== 'linux' || process.arch !== arch) throw new Error('Build Linux packages on Linux with the matching CPU architecture.');
  const version = await engine.update();
  const hash = createHash('sha256').update(await fs.readFile(engine.exe)).digest('hex');
  await fs.writeFile(path.join(dir, 'SHA256SUMS'), `${hash}  yt-dlp\n`);
  await fs.writeFile(path.join(dir, 'THIRD-PARTY-NOTICES.txt'),
    `MixDesk bundles the unmodified official ${engine.target.asset} release ${version}.\n` +
    `Upstream source and build instructions: https://github.com/yt-dlp/yt-dlp/tree/${version}\n` +
    `Source archive: https://github.com/yt-dlp/yt-dlp/archive/refs/tags/${version}.tar.gz\n` +
    'The standalone binary includes GPLv3+ third-party code. See LICENSE.GPL-3.0.txt and LICENSE.yt-dlp.txt.\n');
  console.log(`Verified ${engine.target.asset} ${version} (${hash}).`);
}

module.exports = async context => {
  if (context.electronPlatformName !== 'linux') return;
  const arch = { 1: 'x64', 3: 'arm64' }[context.arch];
  if (!arch) throw new Error('Unsupported Linux build architecture.');
  await prepareLinux(arch);
};
if (require.main === module) prepareLinux().catch(error => { console.error(error.message); process.exitCode = 1; });
