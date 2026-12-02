const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Mixcloud } = require('../electron/mixcloud.cjs');
test('search encodes input, normalizes users and validates pagination context',async()=>{
 const requests=[];const client=new Mixcloud(async url=>{requests.push(url);return Response.json({data:[{username:'alice',name:'Alice',tags:[null]}],paging:{next:'https://api.mixcloud.com/search/?q=a%26b&type=user&offset=30&access_token=old'}});});
 const page=await client.search({query:'a&b',type:'user'},'new');
 assert.equal(requests[0].searchParams.get('q'),'a&b');assert.equal(page.items[0].kind,'user');assert.equal(page.next.includes('access_token'),false);
 await client.search({query:'a&b',type:'user',next:page.next});
 await assert.rejects(client.search({query:'different',type:'user',next:page.next}),/INVALID_REQUEST/);
 await assert.rejects(client.search({query:' ',type:'user'}),/INVALID_REQUEST/);
});
test('loads following then creator uploads, redacts paging tokens', async () => {
 const requests = [], headers = [];
 const client = new Mixcloud(async (u,options) => { requests.push(u); headers.push(options.headers); return Response.json({ data:[{key:'/creator/',username:'creator',name:'Creator'}],paging:{next:'https://api.mixcloud.com/alice/following/?offset=30&access_token=secret'} }); });
 const first = await client.page({ name:'alice',section:'following' },'secret');
 assert.equal(first.items[0].kind,'user');
 assert.equal(new URL(first.next).searchParams.has('access_token'),false);
 await client.page({name:'alice',section:'cloudcasts',creator:'creator'},'secret');
 assert.equal(requests[1].pathname,'/creator/cloudcasts/');
 assert.equal(requests[1].searchParams.has('access_token'),false);
 assert.equal(headers[1].Authorization,'Bearer secret');
});
test('does not follow malicious pagination or HTTP redirects', async () => {
 const client = new Mixcloud(async (_u, options) => { assert.equal(options.redirect,'error'); return Response.json({data:[],paging:{next:'https://evil.com/'}}); });
 await assert.rejects(client.page({section:'popular'}),/INVALID_API_URL/);
});
test('maps revocation, rate limiting, missing profiles and network failures', async () => {
 for (const [status,code] of [[401,'AUTH_EXPIRED'],[403,'AUTH_EXPIRED'],[404,'NOT_FOUND'],[429,'RATE_LIMIT'],[500,'NETWORK']]) {
  await assert.rejects(new Mixcloud(async () => new Response('',{status})).profile('alice'), new RegExp(code));
 }
 await assert.rejects(new Mixcloud(async () => {throw Error('sensitive URL');}).profile('alice'),/^Error: NETWORK$/);
});
