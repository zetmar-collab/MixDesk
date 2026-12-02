const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const { createHash } = require('node:crypto');
const { Ytdlp, boundedBody } = require('../electron/ytdlp.cjs');
function child() {
 const process=new EventEmitter();process.stdout=new PassThrough();process.stderr=new PassThrough();
 process.kill=()=>{queueMicrotask(()=>process.emit('close',1));return true;};return process;
}
test('Windows cancellation and timeout wait for process close and return stable codes',async()=>{
 const engine=new Ytdlp('unused',()=>{},{spawn:()=>child()});
 const pending=engine.run([],true,1000);engine.cancel();await assert.rejects(pending,/CANCELLED/);assert.equal(engine.active,null);
 engine.cancelRequested=false;await assert.rejects(engine.run([],true,5),/TIMEOUT/);assert.equal(engine.active,null);
});
test('checksum mismatch and interrupted update preserve the installed executable',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mixdesk-update-'));
 try {
  const engine=new Ytdlp(dir,()=>{},{platform:'win32',arch:'x64',fetch:async url=>{
   if(String(url).includes('api.github.com'))return Response.json({assets:['SHA2-256SUMS','yt-dlp.exe'].map(name=>({name,browser_download_url:'https://github.com/yt-dlp/yt-dlp/releases/download/test/'+name}))});
   if(String(url).endsWith('SHA2-256SUMS'))return new Response('0'.repeat(64)+'  yt-dlp.exe');
   return new Response('replacement');
  }});
  await fs.writeFile(engine.exe,'original');await assert.rejects(engine.update(),/UPDATE_CHECKSUM/);
  assert.equal(await fs.readFile(engine.exe,'utf8'),'original');assert.equal(engine.updating,false);
  engine.fetch=async()=>{throw new Error('NETWORK');};await assert.rejects(engine.update(),/NETWORK/);
  assert.equal(await fs.readFile(engine.exe,'utf8'),'original');assert.equal(engine.updating,false);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('verified but broken replacement is not installed',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mixdesk-broken-update-'));
 try {
  const binary=Buffer.from('broken'),hash=createHash('sha256').update(binary).digest('hex');
  const engine=new Ytdlp(dir,()=>{},{platform:'win32',arch:'x64',spawn:()=>{const p=child();queueMicrotask(()=>p.emit('close',1));return p;},fetch:async url=>{
   if(String(url).includes('api.github.com'))return Response.json({assets:['SHA2-256SUMS','yt-dlp.exe'].map(name=>({name,browser_download_url:'https://github.com/yt-dlp/yt-dlp/releases/download/test/'+name}))});
   return new Response(String(url).endsWith('SHA2-256SUMS')?hash+'  yt-dlp.exe':binary);
  }});
  await fs.writeFile(engine.exe,'original');await assert.rejects(engine.update(),/PLAYBACK_FAILED/);
  assert.equal(await fs.readFile(engine.exe,'utf8'),'original');assert.deepEqual(await fs.readdir(dir),['yt-dlp.exe']);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('oversized update bodies are rejected before installation',async()=>{
 await assert.rejects(boundedBody(new Response('oversized'),3),/UPDATE_FAILED/);
});
test('failed preparation removes partial output and releases the guard',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mixdesk-partial-'));let closed=false;
 try {
  const engine=new Ytdlp(dir,()=>{},{guardFactory:()=>({start:async()=>'',close:async()=>{closed=true;}})});
  engine.run=async args=>{await fs.writeFile(args[args.indexOf('--output')+1].replace('%(ext)s','mp3.part'),'partial');throw new Error('CANCELLED');};
  await assert.rejects(engine.prepare('https://example.com/a'),/CANCELLED/);
  assert.deepEqual(await fs.readdir(engine.cache),[]);assert.equal(engine.preparing,false);assert.equal(closed,true);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
test('audio exceeding the available cache budget is rejected and removed',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mixdesk-limit-'));
 try{
  const engine=new Ytdlp(dir,()=>{},{guardFactory:()=>({start:async()=>'',close:async()=>{}})});
  engine.run=async args=>{await fs.writeFile(args[args.indexOf('--output')+1].replace('%(ext)s','mp3'),Buffer.alloc(2*1024**2));return '__RESULT__'+JSON.stringify({title:'large'});};
  await assert.rejects(engine.prepare('https://example.com/a',1024**2),/CACHE_LIMIT/);assert.deepEqual(await fs.readdir(engine.cache),[]);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
});
