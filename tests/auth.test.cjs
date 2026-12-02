const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AuthSession } = require('../electron/auth.cjs');
test('logout invalidates pending account responses and OAuth code exchanges', () => {
 const auth = new AuthSession(); const pending = auth.begin(); auth.begin();
 assert.throws(()=>auth.assert(pending),/CANCELLED/);
 auth.start('client','synthetic-secret'); const code = auth.take();
 assert.equal(auth.oauth,null); assert.throws(()=>auth.take(),/OAUTH_CONFIG/);
 auth.begin(); assert.throws(()=>auth.assert(code.generation),/CANCELLED/);
});
test('OAuth credentials are actually discarded on expiry', async () => {
 const auth = new AuthSession(10); auth.start('client','synthetic-secret');
 await new Promise(resolve=>setTimeout(resolve,25));
 assert.equal(auth.oauth,null); assert.equal(auth.timer,null); assert.throws(()=>auth.take(),/OAUTH_CONFIG/);
});

test('loopback OAuth validates state, supplies PKCE and consumes a callback once',async()=>{
 const {createHash}=require('node:crypto');const auth=new AuthSession(10000);let received;const done=new Promise(resolve=>{received=resolve;});
 try{
  const url=new URL(await auth.startLoopback('client','synthetic-secret',(code,credentials)=>received({code,credentials})));
  assert.equal(url.searchParams.get('response_type'),'code');assert.equal(url.searchParams.get('code_challenge_method'),'S256');
  const credentials=auth.oauth;assert.equal(createHash('sha256').update(credentials.verifier).digest('base64url'),url.searchParams.get('code_challenge'));
  const redirect=url.searchParams.get('redirect_uri');assert.match(redirect,/^http:\/\/127\.0\.0\.1:\d+\/callback$/);
  const invalid=await fetch(redirect+'?state=wrong&code=synthetic',{headers:{Connection:'close'}});assert.equal(invalid.status,403);assert.equal(auth.oauth,credentials);
  const good=await fetch(redirect+'?'+new URLSearchParams({state:credentials.state,code:'synthetic-code'}),{headers:{Connection:'close'}});assert.equal(good.status,200);
  const result=await done;assert.equal(result.code,'synthetic-code');assert.equal(result.credentials.redirectUri,redirect);assert.equal(auth.oauth,null);
 }finally{auth.begin();}
});
test('loopback OAuth listener closes on cancellation',async()=>{const auth=new AuthSession(10000);const url=new URL(await auth.startLoopback('client','secret',()=>{}));const callback=url.searchParams.get('redirect_uri');auth.begin();await assert.rejects(fetch(callback,{headers:{Connection:'close'}}));});
