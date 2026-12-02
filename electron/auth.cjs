const http = require('node:http');
const { randomBytes, createHash } = require('node:crypto');
// Invalidates every in-flight account operation when the account changes.
class AuthSession {
  constructor(ttl = 300000) { this.generation = 0; this.accountGeneration = 0; this.ttl = ttl; this.oauth = null; this.timer = null; }
  clearOAuth() { clearTimeout(this.timer); this.timer = null; this.oauth = null; this.server?.close(); this.server=null; }
  begin() { this.clearOAuth(); return ++this.generation; }
  changed() { return ++this.accountGeneration; }
  assert(generation) { if (generation !== this.generation) throw new Error('CANCELLED'); }
  start(clientId, secret) {
    const generation = this.begin();
    this.oauth = { clientId, secret, generation, expires: Date.now() + this.ttl };
    this.timer = setTimeout(() => this.clearOAuth(), this.ttl);
    this.timer.unref?.();
  }
  async startLoopback(clientId, secret, onCode) {
    this.start(clientId, secret);
    const value=this.oauth;
    value.state=randomBytes(32).toString('base64url');value.verifier=randomBytes(32).toString('base64url');
    const server=http.createServer((req,res)=>{
      res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
      let url;try{url=new URL(req.url,value.redirectUri);}catch{res.writeHead(400);res.end();return;}
      if(req.method!=='GET' || req.headers.host!==new URL(value.redirectUri).host || url.pathname!=='/callback' || url.searchParams.get('state')!==value.state || this.oauth!==value){res.writeHead(403);res.end('Invalid callback');return;}
      const code=url.searchParams.get('code');
      if(url.searchParams.has('error') || !code || code.length>4096){this.clearOAuth();res.writeHead(400);res.end('Authorization denied. Return to MixDesk.');return;}
      const credentials=this.take();res.end('Authorization received. Return to MixDesk.');
      Promise.resolve().then(()=>onCode(code,credentials)).catch(()=>{});
    });
    this.server=server;server.headersTimeout=10000;server.requestTimeout=10000;
    await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
    if(this.oauth!==value){server.close();throw new Error('CANCELLED');}
    value.redirectUri='http://127.0.0.1:'+server.address().port+'/callback';
    return 'https://www.mixcloud.com/oauth/authorize/?'+new URLSearchParams({response_type:'code',client_id:clientId,redirect_uri:value.redirectUri,state:value.state,code_challenge:createHash('sha256').update(value.verifier).digest('base64url'),code_challenge_method:'S256'});
  }
  take() {
    const value = this.oauth; this.clearOAuth();
    if (!value || value.expires <= Date.now()) throw new Error('OAUTH_CONFIG');
    this.assert(value.generation); return value;
  }
}
module.exports = { AuthSession };
