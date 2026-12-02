const http = require('node:http');
const net = require('node:net');
const dns = require('node:dns/promises');
const { randomBytes } = require('node:crypto');
const ipaddr = require('ipaddr.js');

function publicAddress(value) {
  try {
    let address = ipaddr.parse(value);
    if (address.kind() === 'ipv6' && address.isIPv4MappedAddress()) address = address.toIPv4Address();
    return address.range() === 'unicast';
  } catch { return false; }
}
async function resolvePublic(host, lookup = dns.lookup) {
  host = host.replace(/^\[|\]$/g, '');
  if (net.isIP(host)) {
    if (!publicAddress(host)) throw new Error('BLOCKED_ADDRESS');
    return { address: host, family: net.isIP(host) };
  }
  if (!host.includes('.') || /\.(local|localhost|internal)\.?$/i.test(host)) throw new Error('BLOCKED_ADDRESS');
  let timer;
  const addresses = await Promise.race([
    lookup(host, { all: true, verbatim: true }),
    new Promise((_resolve,reject) => { timer = setTimeout(() => reject(new Error('TIMEOUT')),10000); timer.unref?.(); })
  ]).finally(() => clearTimeout(timer));
  if (!addresses.length || addresses.some(x => !publicAddress(x.address))) throw new Error('BLOCKED_ADDRESS');
  return addresses[0];
}
// Each destination (including redirects and media fragments) is resolved once and
// the connection is pinned to that public IP, preventing DNS rebinding.
class NetworkGuard {
  constructor(resolve = resolvePublic) { this.resolve = resolve; this.sockets = new Set(); this.server = null; this.blocked = false; }
  async start() {
    const password = randomBytes(24).toString('hex');
    const authorization = 'Basic ' + Buffer.from('mixdesk:' + password).toString('base64');
    const authorized = req => req.headers['proxy-authorization'] === authorization;
    const destination = async (host, port) => {
      if (![80, 443].includes(Number(port))) throw new Error('BLOCKED_ADDRESS');
      return this.resolve(host);
    };
    const track = socket => { this.sockets.add(socket); socket.on('close', () => this.sockets.delete(socket)); socket.on('error', () => {}); socket.setTimeout(45000, () => socket.destroy()); return socket; };
    this.server = http.createServer(async (req, res) => {
      if (!authorized(req)) { res.writeHead(407); res.end(); return; }
      try {
        const url = new URL(req.url);
        if (url.protocol !== 'http:' || url.username || url.password) throw new Error('BLOCKED_ADDRESS');
        const target = await destination(url.hostname, url.port || 80);
        if (res.destroyed) return;
        const headers = { ...req.headers, host: url.host };
        delete headers['proxy-authorization']; delete headers['proxy-connection'];
        const upstream = http.request({ host: target.address, family: target.family, port: url.port || 80, path: url.pathname + url.search, method: req.method, headers, agent: false }, response => {
          res.writeHead(response.statusCode, response.headers); response.pipe(res);
        });
        upstream.on('socket', track);
        upstream.on('error', () => { if (!res.headersSent) res.writeHead(502); res.end(); });
        res.on('close', () => upstream.destroy()); req.pipe(upstream);
      } catch (error) { this.blocked ||= error.message === 'BLOCKED_ADDRESS'; if (!res.headersSent) res.writeHead(403); res.end(); }
    });
    this.server.on('connection', track);
    this.server.on('connect', async (req, socket, head) => {
      if (!authorized(req)) { socket.end('HTTP/1.1 407 Proxy Authentication Required\r\n\r\n'); return; }
      try {
        const url = new URL('https://' + req.url);
        if (url.username || url.password || url.pathname !== '/') throw new Error('BLOCKED_ADDRESS');
        const target = await destination(url.hostname, url.port || 443);
        if (socket.destroyed) return;
        const upstream = track(net.connect({ host: target.address, family: target.family, port: url.port || 443 }));
        upstream.once('connect', () => { socket.write('HTTP/1.1 200 Connection Established\r\n\r\n'); if (head.length) upstream.write(head); socket.pipe(upstream); upstream.pipe(socket); });
        upstream.once('error', () => socket.destroy()); socket.once('close', () => upstream.destroy());
      } catch (error) { this.blocked ||= error.message === 'BLOCKED_ADDRESS'; socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); }
    });
    this.server.on('upgrade', (_req, socket) => socket.destroy());
    this.server.requestTimeout = 45000; this.server.headersTimeout = 10000;
    await new Promise((resolve, reject) => { this.server.once('error', reject); this.server.listen(0, '127.0.0.1', resolve); });
    return `http://mixdesk:${password}@127.0.0.1:${this.server.address().port}`;
  }
  async close() {
    for (const socket of this.sockets) socket.destroy();
    if (this.server?.listening) await new Promise(resolve => this.server.close(resolve));
  }
}
module.exports = { publicAddress, resolvePublic, NetworkGuard };
