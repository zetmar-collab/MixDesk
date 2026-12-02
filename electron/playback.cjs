const { webUrl } = require('./domain.cjs');
class Playback {
  constructor(downloader, settings) {
    this.downloader = downloader; this.settings = settings; this.current = null; this.staged = null;
    this.background = null; this.foreground = false; this.intent = 0;
  }
  get(id) { return [this.current, this.staged, this.background?.item].find(item => item?.id === id); }
  budget() { return Math.min(2 * 1024 ** 3, this.settings().cacheLimitMiB * 1024 ** 2 - (this.current?.size || 0)); }
  async stopBackground() {
    const job = this.background;
    if (!job) return;
    if (!job.item) this.downloader.cancel();
    await job.promise.catch(() => {});
    if (this.background === job) this.background = null;
  }
  async prepare(value) {
    const url = webUrl(value);
    if (this.foreground) throw new Error('BUSY');
    this.foreground = true;
    const intent = ++this.intent;
    try {
      let item;
      if (this.background?.url === url) {
        const job = this.background;
        try { item = await job.promise; } catch (error) { if (error.message === 'CANCELLED' || intent !== this.intent) throw new Error('CANCELLED'); }
        if (this.background === job) this.background = null;
      } else await this.stopBackground();
      if (intent !== this.intent) throw new Error('CANCELLED');
      if (this.staged) { this.staged = null; await this.downloader.clear([this.current?.file]); }
      if (!item) {
        await this.downloader.clear([this.current?.file]);
        if (intent !== this.intent) throw new Error('CANCELLED');
        item = await this.downloader.prepare(url, this.budget());
      }
      if (intent !== this.intent) throw new Error('CANCELLED');
      item.intent = intent;
      this.staged = item;
      return item;
    } finally { this.foreground = false; }
  }
  assertStaged(id) {
    if (!this.staged || this.staged.id !== id) throw new Error('INVALID_REQUEST');
    if (this.staged.intent !== this.intent) throw new Error('CANCELLED');
  }
  async activate(id) {
    this.assertStaged(id);
    this.current = this.staged; this.staged = null;
    // Old audio is removed by the next prepare/prefetch/clear, after commit.
    return this.current;
  }
  validateLimit(limitMiB) {
    if (this.foreground || this.background || this.staged) throw new Error('BUSY');
    if (limitMiB * 1024 ** 2 < (this.current?.size || 0) + 1024 ** 2) throw new Error('CACHE_LIMIT');
  }
  async prefetch(value) {
    if (this.foreground || this.staged) return null;
    const intent = ++this.intent;
    const url = value ? webUrl(value) : null;
    if (this.background?.url === url) return this.background.promise;
    await this.stopBackground();
    if (intent !== this.intent || this.foreground || !url || !this.settings().prefetch) return null;
    await this.downloader.clear([this.current?.file]);
    if (intent !== this.intent || this.foreground) return null;
    const job = { url, item: null };
    this.background = job;
    job.promise = this.downloader.prepare(url, this.budget()).then(item => { job.item = item; return item; });
    job.promise.catch(() => {});
    return job.promise;
  }
  cancel() { ++this.intent; this.downloader.cancel(); }
  async discard(id) {
    if (this.foreground || this.staged?.id !== id) return;
    this.staged = null;
    await this.downloader.clear([this.current?.file]);
  }
  async clear() {
    if (this.foreground || this.staged) throw new Error('BUSY');
    ++this.intent; await this.stopBackground(); this.staged = null;
    await this.downloader.clear([this.current?.file]);
  }
}
module.exports = { Playback };
