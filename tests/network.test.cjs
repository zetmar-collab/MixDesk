const { test } = require('node:test');
const assert = require('node:assert/strict');
const { publicAddress, resolvePublic, NetworkGuard } = require('../electron/network.cjs');
const http = require('node:http');
test('rejects local, mapped, reserved and mixed DNS responses', async () => {
 for (const address of ['127.0.0.1','0.0.0.0','10.1.2.3','172.16.0.1','192.168.0.1','169.254.169.254','100.64.0.1','::1','::ffff:127.0.0.1','fc00::1','fe80::1','2001:db8::1']) assert.equal(publicAddress(address),false,address);
 assert.equal(publicAddress('1.1.1.1'),true);
 assert.equal(publicAddress('2606:4700:4700::1111'),true);
 await assert.rejects(resolvePublic('host.example',async()=>[{address:'1.1.1.1',family:4},{address:'127.0.0.1',family:4}]),/BLOCKED_ADDRESS/);
 assert.deepEqual(await resolvePublic('host.example',async()=>[{address:'1.1.1.1',family:4}]),{address:'1.1.1.1',family:4});
});
test('proxy refuses unauthenticated requests and private HTTP/CONNECT destinations',async()=>{
 const guard=new NetworkGuard();const proxy=new URL(await guard.start());
 const authorization='Basic '+Buffer.from(decodeURIComponent(proxy.username)+':'+decodeURIComponent(proxy.password)).toString('base64');
 const request=(target,auth)=>new Promise((resolve,reject)=>{
  const req=http.request({hostname:proxy.hostname,port:proxy.port,path:target,headers:auth?{'proxy-authorization':authorization}:{}},res=>{res.resume();res.on('end',()=>resolve(res.statusCode));});req.on('error',reject);req.end();
 });
 try{
  assert.equal(await request('http://127.0.0.1/',false),407);
  assert.equal(await request('http://127.0.0.1/',true),403);
  const status=await new Promise((resolve,reject)=>{
   const req=http.request({hostname:proxy.hostname,port:proxy.port,method:'CONNECT',path:'127.0.0.1:443',headers:{'proxy-authorization':authorization}});
   req.on('connect',(res,socket)=>{socket.destroy();resolve(res.statusCode);});req.on('error',reject);req.end();
  });assert.equal(status,403);assert.equal(guard.blocked,true);
 }finally{await guard.close();}
});
