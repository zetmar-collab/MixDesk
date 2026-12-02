const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const library = require('./library.cjs');
const { webUrl } = require('./domain.cjs');
const { secureStorageAvailable } = require('./platform.cjs');
const object = value => value && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' ? value.slice(0, 4096) : '';
function tracks(value, limit = 200) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  return value.filter(object).flatMap(item => {
    let url; try { url = webUrl(item.url); } catch { return []; }
    if (seen.has(url)) return []; seen.add(url);
    return [{ url, name: text(item.name || item.title), creator: text(item.creator), image: /^https:\/\//.test(item.image || '') ? text(item.image) : '', duration: Number.isFinite(item.duration) && item.duration > 0 ? item.duration : 0, kind: 'show' }];
  }).slice(0, limit);
}
function positionUpdate(positions, url, seconds) {
  const next = { ...positions }; delete next[url]; next[url] = seconds;
  return Object.fromEntries(Object.entries(next).slice(-200));
}
function normalizeSettings(value) {
  const data = object(value) ? value : {};
  const positions = {};
  for (const [url, seconds] of Object.entries(object(data.positions) ? data.positions : {}).slice(-200)) {
    try { webUrl(url); if (Number.isFinite(seconds) && seconds >= 0) Object.defineProperty(positions, url, { value: seconds, enumerable: true }); } catch { /* discard invalid persisted entries */ }
  }
  return {
    playlists: library.playlists(data.playlists, tracks), chapters: library.chapters(data.chapters), listened: library.urls(data.listened),
    closeToTray: data.closeToTray === true, audioOutput: text(data.audioOutput),
    language: ['pl', 'en'].includes(data.language) ? data.language : 'pl',
    theme: ['dark', 'light'].includes(data.theme) ? data.theme : 'dark',
    volume: Number.isFinite(data.volume) ? Math.max(0, Math.min(1, data.volume)) : 0.8,
    profile: object(data.profile) && typeof data.profile.name === 'string' ? data.profile : null,
    clientId: text(data.clientId), token: typeof data.token === 'string' ? data.token : null,
    history: tracks(data.history, 50), bookmarks: tracks(data.bookmarks), queue: tracks(data.queue), positions,
    lastPlayed: tracks([data.lastPlayed])[0] || null,
    prefetch: data.prefetch === true,
    cacheLimitMiB: Number.isFinite(data.cacheLimitMiB) ? Math.round(Math.max(128, Math.min(4096, data.cacheLimitMiB))) : 2048
  };
}
class Store {
  constructor(dir, encryption) {
    this.file = path.join(dir, 'settings.json'); this.encryption = encryption; this.pending = Promise.resolve();
    fs.mkdirSync(dir, { recursive: true });
    let parsed, recover = false;
    try {
      parsed = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      if (!object(parsed)) throw new Error('INVALID_SETTINGS');
    } catch (error) {
      if (error.code !== 'ENOENT') {
        try { fs.copyFileSync(this.file, this.file + '.invalid-' + randomUUID()); recover = true; } catch { /* recovery must work on read-only disks */ }
      }
    }
    this.data = normalizeSettings(parsed);
    if (recover) this.save({}).catch(() => {});
  }
  save(patch) {
    const operation = this.pending.then(async () => {
      const next = normalizeSettings({ ...this.data, ...(typeof patch === 'function' ? patch(this.data) : patch) });
      const temporary = this.file + '.' + randomUUID() + '.tmp';
      try {
        await fsp.writeFile(temporary, JSON.stringify(next, null, 2), { mode: 0o600 });
        await fsp.rename(temporary, this.file);
        this.data = next;
      } catch (error) {
        await fsp.rm(temporary, { force: true }).catch(() => {}); throw error;
      }
    });
    this.pending = operation.catch(() => {}); return operation;
  }
  secret(key, value) {
    if (key !== 'token') throw new Error('INVALID_REQUEST');
    if (!value) return this.save({ token: null });
    if (!secureStorageAvailable(this.encryption)) throw new Error('ENCRYPTION_UNAVAILABLE');
    return this.save({ token: this.encryption.encryptString(value).toString('base64') });
  }
  readSecret(key) {
    if (!this.data[key]) return '';
    try { return this.encryption.decryptString(Buffer.from(this.data[key], 'base64')); } catch { return ''; }
  }
  public() {
    const { token, ...data } = this.data;
    return { ...data, authenticated: !!this.readSecret('token') };
  }
}
module.exports = { Store, normalizeSettings, tracks, positionUpdate };
