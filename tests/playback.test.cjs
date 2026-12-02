const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Playback } = require('../electron/playback.cjs');
function downloader() {
 let count = 0;
 return { calls: [], cleared: [], async prepare(url,budget) { this.calls.push({url,budget}); return {id:String(++count),url,file:'audio-'+count,size:100,title:url}; }, async clear(files){this.cleared.push(files);},cancel(){} };
}
test('prefetch is reused and the playing file survives until activation', async () => {
 const engine = downloader(), playback = new Playback(engine,()=>({cacheLimitMiB:128,prefetch:true}));
 const first = await playback.prepare('https://example.com/a');
 assert.equal(playback.current,null); await playback.activate(first.id);
 await playback.prefetch('https://example.com/b');
 const second = await playback.prepare('https://example.com/b');
 assert.equal(engine.calls.length,2); assert.equal(playback.get(first.id),first); assert.equal(playback.get(second.id),second);
 assert.equal(engine.calls[1].budget,128*1024**2-100);
 await playback.activate(second.id); assert.equal(playback.current,second); assert.equal(playback.get(first.id),undefined);
});
test('failed replacement keeps current playback and rejects concurrent prepares', async () => {
 const engine=downloader(), playback=new Playback(engine,()=>({cacheLimitMiB:128,prefetch:false}));
 const first=await playback.prepare('https://example.com/a');await playback.activate(first.id);
 let reject;engine.prepare=()=>new Promise((_resolve,fail)=>{reject=fail;});
 const pending=playback.prepare('https://example.com/b');
 await assert.rejects(playback.prepare('https://example.com/c'),/BUSY/);
 reject(new Error('PLAYBACK_FAILED'));await assert.rejects(pending,/PLAYBACK_FAILED/);
 assert.equal(playback.current,first);assert.equal(playback.foreground,false);
});
test('clear cancels background and preserves the playing audio', async () => {
 const engine=downloader(), playback=new Playback(engine,()=>({cacheLimitMiB:128,prefetch:true}));
 const first=await playback.prepare('https://example.com/a');await playback.activate(first.id);
 await playback.prefetch('https://example.com/b');await playback.clear();
 assert.equal(playback.background,null);assert.deepEqual(engine.cleared.at(-1),[first.file]);
});
test('cancellation during preparation setup never starts another download',async()=>{
 const engine=downloader(),playback=new Playback(engine,()=>({cacheLimitMiB:128,prefetch:true}));
 const pending=playback.prepare('https://example.com/a');playback.cancel();
 await assert.rejects(pending,/CANCELLED/);assert.equal(engine.calls.length,0);assert.equal(playback.staged,null);
});
test('discarding unsupported audio preserves the current source and allows cache clearing',async()=>{
 const engine=downloader(),playback=new Playback(engine,()=>({cacheLimitMiB:128,prefetch:false}));
 const first=await playback.prepare('https://example.com/a');await playback.activate(first.id);
 const second=await playback.prepare('https://example.com/b');await assert.rejects(playback.clear(),/BUSY/);
 await playback.discard(second.id);await playback.clear();assert.equal(playback.current,first);assert.equal(playback.staged,null);
});
