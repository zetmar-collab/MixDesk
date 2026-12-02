const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');
const { webUrl } = require('./domain.cjs');
const { NetworkGuard } = require('./network.cjs');
const { engineTarget } = require('./platform.cjs');
const RELEASE = 'https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest';
function checksumFor(text, name) {
  const row = text.split(/\r?\n/).find(line => line.trim().split(/\s+/).at(-1)?.replace(/^\*/, '') === name);
  const hash = row?.trim().split(/\s+/)[0];
  if (!/^[a-f0-9]{64}$/i.test(hash || '')) throw new Error('UPDATE_CHECKSUM');
  return hash.toLowerCase();
}
async function boundedBody(response, limit) {
  const chunks = []; let size = 0;
  if (Number(response.headers.get('content-length')) > limit) { await response.body?.cancel(); throw new Error('UPDATE_FAILED'); }
  for await (const chunk of response.body) { size += chunk.length; if (size > limit) throw new Error('UPDATE_FAILED'); chunks.push(chunk); }
  return Buffer.concat(chunks);
}
class Ytdlp {
  constructor(dir, notify = () => {}, dependencies = {}) {
    this.target = engineTarget(dependencies.platform, dependencies.arch);
    this.dir = dir; this.exe = path.join(dir, this.target.executable); this.cache = path.join(dir, 'audio'); this.notify = notify;
    this.active = null; this.running = null; this.updating = false; this.preparing = false; this.cancelRequested = false; this.failure = null;
    this.spawn = dependencies.spawn || spawn; this.fetch = dependencies.fetch || fetch;
    this.guardFactory = dependencies.guardFactory || (() => new NetworkGuard());
  }
  async version() { if (this.updating) return this.installedVersion || null; try { return this.installedVersion = (await this.run(['--version'], false, 15000)).trim(); } catch { return null; } }
  run(args, track = false, timeout = 120000, executable = this.exe) {
    if (track && this.cancelRequested) return Promise.reject(new Error('CANCELLED'));
    const promise = new Promise((resolve, reject) => {
      const child = this.spawn(executable, args, { windowsHide: true, shell: false, env: { ...process.env, NO_PROXY: '', no_proxy: '' } });
      if (track) { this.active = child; this.failure = null; }
      let out = '', ended = false, failure = null;
      const timer = setTimeout(() => { failure = new Error('TIMEOUT'); child.kill(); }, timeout);
      const finish = error => { if (ended) return; ended = true; clearTimeout(timer); if (this.active === child) this.active = null; error ? reject(error) : resolve(out); };
      child.stdout.on('data', chunk => {
        out += chunk.toString();
        if (out.length > 8e6) { failure = new Error('OUTPUT_TOO_LARGE'); child.kill(); return; }
        const matches = chunk.toString().match(/\[download\]\s+([\d.]+)%/g);
        if (matches?.length) this.notify({ type: 'download', percent: Math.min(100, parseFloat(matches.at(-1).match(/[\d.]+/)[0])) });
      });
      // Drain stderr, but never retain URLs or credentials emitted by extractors.
      child.stderr.on('data', () => {});
      child.on('error', error => finish(error.code === 'ENOENT' ? new Error('YTDLP_MISSING') : error));
      child.on('close', code => finish(failure || (track && this.failure) || (track && this.cancelRequested ? new Error('CANCELLED') : code === 0 ? null : new Error('PLAYBACK_FAILED'))));
    });
    if (track) this.running = promise;
    return promise;
  }
  cancel() { this.cancelRequested = true; this.active?.kill(); }
  async drain() { await this.running?.catch(() => {}); }
  async update() {
    if (this.updating || this.preparing || this.active) throw new Error('BUSY');
    this.updating = true;
    const temporary = this.exe + (this.target.executable.endsWith('.exe') ? '.new.exe' : '.new');
    try {
      await fs.mkdir(this.dir, { recursive: true });
      const fetchAsset = async (url, options) => { try { return await this.fetch(url, options); } catch (error) { if (error.name === 'TimeoutError' || error.name === 'AbortError') throw new Error('TIMEOUT'); throw new Error('NETWORK'); } };
      const res = await fetchAsset(RELEASE, { signal: AbortSignal.timeout(30000), redirect: 'error' });
      if (!res.ok) throw new Error('UPDATE_FAILED');
      const release = JSON.parse((await boundedBody(res, 2 * 1024 * 1024)).toString());
      const getAsset = async (name, limit) => {
        const url = release.assets?.find(x => x.name === name)?.browser_download_url;
        if (!url || !url.startsWith('https://github.com/yt-dlp/yt-dlp/releases/download/')) throw new Error('UPDATE_FAILED');
        const response = await fetchAsset(url, { signal: AbortSignal.timeout(180000) });
        if (!response.ok) throw new Error('UPDATE_FAILED');
        return boundedBody(response, limit);
      };
      this.notify({ type: 'update' });
      const hashes = await getAsset('SHA2-256SUMS', 1024 * 1024);
      const binary = await getAsset(this.target.asset, 200 * 1024 * 1024);
      if (createHash('sha256').update(binary).digest('hex') !== checksumFor(hashes.toString(), this.target.asset)) throw new Error('UPDATE_CHECKSUM');
      await fs.writeFile(temporary, binary, { mode: 0o700 });
      if (this.target.executable !== 'yt-dlp.exe') await fs.chmod(temporary, 0o700);
      const version = (await this.run(['--version'], false, 15000, temporary)).trim();
      if (!/^\d{4}\.\d{2}\.\d{2}/.test(version)) throw new Error('UPDATE_FAILED');
      await fs.rename(temporary, this.exe);
      this.installedVersion = version; return version;
    } finally { await fs.rm(temporary, { force: true }).catch(() => {}); this.updating = false; }
  }
  async prepare(value, maxBytes = 2 * 1024 ** 3) {
    const url = webUrl(value);
    if (this.preparing || this.active || this.updating) throw new Error('BUSY');
    if (maxBytes < 1024 * 1024) throw new Error('CACHE_LIMIT');
    this.preparing = true; this.cancelRequested = false;
    const id = randomUUID(), output = path.join(this.cache, `${id}.%(ext)s`), guard = this.guardFactory();
    let monitor;
    try {
      await fs.mkdir(this.cache, { recursive: true });
      const proxy = await guard.start();
      let checking = false;
      monitor = setInterval(async () => {
        if (checking || !this.active) return; checking = true;
        try {
          const files = (await fs.readdir(this.cache)).filter(file => file.startsWith(id + '.'));
          const sizes = await Promise.all(files.map(file => fs.stat(path.join(this.cache, file)).then(s => s.size).catch(() => 0)));
          const disk = await fs.statfs(this.cache);
          if (sizes.reduce((a,b) => a+b, 0) > maxBytes || disk.bavail * disk.bsize < 16 * 1024 ** 2) { this.failure = new Error('CACHE_LIMIT'); this.active?.kill(); }
        } catch (error) { this.failure = error; this.active?.kill(); } finally { checking = false; }
      }, 1000);
      const raw = await this.run(['--ignore-config','--no-plugin-dirs','--no-playlist','--no-warnings','--no-colors','--newline','--progress','--no-mtime','--proxy',proxy,'--downloader','native','--hls-prefer-native','--socket-timeout','30','--retries','3','--fragment-retries','3','--max-filesize',String(Math.floor(maxBytes)),'--format','bestaudio[protocol=https]/bestaudio[protocol=http]/bestaudio[protocol=m3u8_native]/bestaudio[protocol=http_dash_segments]','--output',output,'--print','after_move:__RESULT__%()j','--',url], true, 1200000);
      const line = raw.split(/\r?\n/).find(l => l.startsWith('__RESULT__'));
      if (!line) throw new Error('PLAYBACK_FAILED');
      const info = JSON.parse(line.slice(10));
      const file = (await fs.readdir(this.cache)).find(f => f.startsWith(id + '.') && !/\.(part|ytdl|json)$/.test(f));
      if (!file) throw new Error('PLAYBACK_FAILED');
      const full = path.join(this.cache, file), size = (await fs.stat(full)).size;
      if (!size || size > maxBytes) throw new Error('CACHE_LIMIT');
      return { id, file: full, size, title: String(info.title || url), creator: String(info.uploader || ''), duration: Number(info.duration) || 0, image: info.thumbnail || '', url };
    } catch (error) {
      for (const file of await fs.readdir(this.cache).catch(() => [])) if (file.startsWith(id + '.')) await fs.rm(path.join(this.cache, file), { force: true }).catch(() => {});
      if (guard.blocked && error.message === 'PLAYBACK_FAILED') throw new Error('BLOCKED_ADDRESS');
      throw error;
    } finally { clearInterval(monitor); await guard.close(); this.preparing = false; this.running = null; }
  }
  async clear(keep = []) {
    if (this.active || this.preparing) throw new Error('BUSY');
    const preserved = new Set(Array.isArray(keep) ? keep : [keep]);
    await fs.mkdir(this.cache, { recursive: true });
    for (const file of await fs.readdir(this.cache)) if (!preserved.has(path.join(this.cache, file))) await fs.rm(path.join(this.cache, file), { force: true });
  }
}
module.exports = { Ytdlp, checksumFor, boundedBody };
