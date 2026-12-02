const fs = require('node:fs/promises');
const path = require('node:path');
const sync = require('node:fs');
const KNOWN = new Set(['FORBIDDEN','INVALID_REQUEST','INVALID_URL','INVALID_PROFILE','INVALID_API_URL','INVALID_DATA','NETWORK','RATE_LIMIT','AUTH_EXPIRED','NOT_FOUND','ENCRYPTION_UNAVAILABLE','OAUTH_CONFIG','CANCELLED','BUSY','TIMEOUT','OUTPUT_TOO_LARGE','YTDLP_MISSING','PLAYBACK_FAILED','UPDATE_FAILED','UPDATE_CHECKSUM','CACHE_LIMIT','BLOCKED_ADDRESS','MEDIA']);
function errorCode(error) {
  if (KNOWN.has(error?.message)) return error.message;
  if (['ENOSPC','EDQUOT'].includes(error?.code)) return 'DISK_FULL';
  if (['EACCES','EPERM','EBUSY','EROFS'].includes(error?.code)) return 'FILE_ACCESS';
  if (error instanceof SyntaxError || error instanceof TypeError) return 'INVALID_DATA';
  return 'INTERNAL';
}
class Diagnostics {
  constructor(dir) {
    this.file = path.join(dir, 'diagnostics.json'); this.entries = []; this.pending = Promise.resolve();
    try {
      if (sync.statSync(this.file).size <= 128 * 1024) {
        const data = JSON.parse(sync.readFileSync(this.file,'utf8'));
        if (Array.isArray(data)) this.entries = data.slice(-100).filter(row => row && typeof row.at === 'string' && Number.isFinite(Date.parse(row.at)) && /^[a-z:-]{1,64}$/i.test(row.operation) && [...KNOWN,'DISK_FULL','FILE_ACCESS','INVALID_DATA','INTERNAL'].includes(row.code)).map(({at,operation,code})=>({at,operation,code}));
      }
    } catch { /* diagnostic history cannot block startup */ }
  }
  record(operation, error) {
    // Never store messages, stacks, URLs, tokens or request payloads.
    this.entries.push({ at: new Date().toISOString(), operation: String(operation).replace(/[^a-z:-]/gi, '').slice(0, 64), code: errorCode(error) });
    this.entries = this.entries.slice(-100);
    const body = JSON.stringify(this.entries, null, 2);
    this.pending = this.pending.catch(() => {}).then(() => fs.writeFile(this.file, body, { mode: 0o600 }));
    this.pending.catch(() => {});
  }
  report(versions) { return { versions, errors: this.entries.slice() }; }
}
module.exports = { Diagnostics, errorCode };
