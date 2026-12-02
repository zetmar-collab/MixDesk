// Offline integration tests use a real Electron window and real decoded WAV audio.
const { _electron: electron } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { spawn } = require('node:child_process');
const base = 'https://example.com/';
const shows = ['a','slow','c'].map(name=>({name:name.toUpperCase(),url:base+name,key:'/'+name+'/',kind:'show',duration:90}));
async function launch(dir) {
 const env={...process.env,MIXDESK_TEST_DATA:dir};delete env.ELECTRON_RUN_AS_NODE;
 return electron.launch({args:['.'],env});
}
async function ready(app) {
 const page=await app.firstWindow();await page.waitForFunction(()=>typeof version!=='undefined'&&version!==null);
 return page;
}
(async()=>{
 const dir=path.resolve('test-results/features-'+randomUUID());await fs.mkdir(dir,{recursive:true});
 await fs.writeFile(path.join(dir,'settings.json'),JSON.stringify({language:'pl',lastPlayed:shows[0],positions:{[base+'a']:20}}));
 let app=await launch(dir);
 try {
  const page=await ready(app);const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await app.evaluate(({app},{shows})=>{
   const req=process.mainModule.require.bind(process.mainModule),fsp=req('node:fs/promises'),path=req('node:path');
   global.featureShows=shows;global.featureDownloads=0;
   req(process.cwd()+'/electron/mixcloud.cjs').Mixcloud.prototype.request=async function(url){
    if(String(url).includes('/me/'))return new Promise(resolve=>{global.finishLogin=()=>resolve({username:'test',name:'Test',key:'/test/'});});
    return {data:global.featureShows};
   };
   req(process.cwd()+'/electron/ytdlp.cjs').Ytdlp.prototype.prepare=async function(url){
    ++global.featureDownloads;if(url.endsWith('/fail'))throw new Error('PLAYBACK_FAILED');
    if(url.endsWith('/slow'))await new Promise(resolve=>{global.finishPrepare=resolve;});
    const id='fixture-'+global.featureDownloads, file=path.join(this.cache,id+'.wav');
    const dataSize=8000*90*2,b=Buffer.alloc(44+dataSize);b.write('RIFF');b.writeUInt32LE(36+dataSize,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(dataSize,40);
    await fsp.mkdir(this.cache,{recursive:true});await fsp.writeFile(file,b);
    return {id,file,size:b.length,url,title:url.split('/').at(-1).toUpperCase(),creator:'Fixture',duration:90,image:''};
   };
  },{shows});
  await page.locator('#resume-last').click();
  await page.waitForFunction(()=>playing?.title==='A'&&!busy);
  assert.ok(await page.evaluate(()=>audio.currentTime>=20));
  const instanceEnv={...process.env,MIXDESK_TEST_DATA:dir};delete instanceEnv.ELECTRON_RUN_AS_NODE;
  const second=spawn(require('electron'),['.'],{env:instanceEnv,windowsHide:true,stdio:'ignore'});
  const secondExit=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{second.kill();reject(new Error('Second instance did not exit'));},10000);
   second.once('error',error=>{clearTimeout(timer);reject(error);});second.once('exit',code=>{clearTimeout(timer);resolve(code);});
  });assert.equal(secondExit,0);assert.equal(await page.evaluate(()=>playing.title),'A');
  await page.locator('#search-query').fill('test & mix');await page.locator('#search-form button').click();
  await page.locator('#items .card').nth(2).waitFor();
  await page.locator('#items .card').first().getByRole('button',{name:'Zapisz na później',exact:true}).click();
  await page.waitForFunction(()=>settings.bookmarks?.length===1);
  await page.locator('#items .card-cover').first().click();await page.waitForFunction(()=>!busy&&queue.length===3);
  await page.locator('#next').click();await page.waitForFunction(()=>busy);
  await page.locator('#items .card-cover').nth(2).click();
  assert.equal(await page.evaluate(()=>queueIndex),0);
  await app.evaluate(()=>global.finishPrepare());await page.waitForFunction(()=>!busy&&playing?.title==='SLOW');
  assert.equal(await page.evaluate(()=>queueIndex),1);
  await page.locator('#url').fill(base+'fail');await page.locator('#url-form button').click();
  await page.waitForFunction(()=>!busy&&document.getElementById('status').textContent.includes('yt-dlp'));
  assert.equal(await page.evaluate(()=>queueIndex),1);assert.equal(await page.evaluate(()=>playing.title),'SLOW');
  await page.waitForFunction(()=>!audio.paused);
  await page.locator('#queue-open').click();await page.locator('#queue-items .queue-row').last().getByRole('button',{name:'W górę',exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>queue.map(x=>x.name)),['A','C','SLOW']);assert.equal(await page.evaluate(()=>queueIndex),2);
  await page.locator('#queue-dialog .close').click();
  await page.locator('#settings-nav').click();await page.locator('#prefetch-enabled').check();await page.waitForFunction(()=>settings.prefetch===true);await page.locator('#settings-dialog .close').click();
  const downloadsBefore=await app.evaluate(()=>global.featureDownloads);
  await page.locator('#queue-open').click();await page.locator('#queue-items .queue-row').first().getByRole('button',{name:'Odtwórz',exact:true}).click();
  await page.waitForFunction(()=>!busy&&playing?.title==='A');
  await app.evaluate(async(_electron,count)=>{for(let i=0;i<100&&global.featureDownloads<count+2;i++)await new Promise(r=>setTimeout(r,20));},downloadsBefore);
  assert.equal(await app.evaluate(()=>global.featureDownloads),downloadsBefore+2);
  await page.locator('#queue-dialog .close').click();await page.locator('#next').click();await page.waitForFunction(()=>!busy&&playing?.title==='C');
  // Disable prefetch before a new slow background fixture is requested.
  await page.locator('#settings-nav').click();await page.locator('#prefetch-enabled').uncheck();
  await app.evaluate(()=>global.finishPrepare?.());await page.waitForFunction(()=>settings.prefetch===false);await page.locator('#settings-dialog .close').click();
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.send('media-key','toggle'));await page.waitForFunction(()=>audio.paused);
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.send('media-key','toggle'));await page.waitForFunction(()=>!audio.paused);
  // A completed show must remain at position zero when auto-advance starts.
  await page.locator('#queue-open').click();await page.locator('#queue-items .queue-row').first().getByRole('button',{name:'Odtwórz',exact:true}).click();
  await page.waitForFunction(()=>!busy&&playing?.title==='A');await page.locator('#queue-dialog .close').click();
  await page.evaluate(()=>{audio.currentTime=89.8;});await page.waitForFunction(()=>!busy&&playing?.title==='C');
  assert.equal(await page.evaluate(async()=>{const state=await window.mixdesk.call('settings:get');return state.positions['https://example.com/a'];}),0);
  // The history reply must never repaint a view opened later.
  await app.evaluate(({ipcMain})=>{
   ipcMain.removeHandler('settings:get');ipcMain.handle('settings:get',()=>new Promise(resolve=>{global.finishHistory=()=>resolve({data:{language:'pl',theme:'dark',history:[{name:'STALE',url:'https://example.com/stale'}]}});}));
  });
  await page.evaluate(()=>{view='history';globalThis.pendingHistory=load();});
  await page.evaluate(async()=>{view='home';await load();});await app.evaluate(()=>global.finishHistory());await page.evaluate(()=>globalThis.pendingHistory);
  assert.equal(await page.evaluate(()=>items.some(x=>x.name==='STALE')),false);
  // Logout beats a late token response in the real main process and DPAPI path.
  await page.evaluate(()=>{globalThis.pendingLogin=window.mixdesk.call('auth:token','synthetic-test-token').then(()=>null,e=>e.message);});
  await app.evaluate(async()=>{while(!global.finishLogin)await new Promise(r=>setTimeout(r,10));});
  await page.evaluate(()=>window.mixdesk.call('auth:logout'));await app.evaluate(()=>global.finishLogin());
  assert.equal(await page.evaluate(()=>globalThis.pendingLogin),'CANCELLED');
  await page.locator('#sleep-open').click();await page.locator('#sleep-mode').selectOption('end');await page.locator('#sleep-form button').click();
  await page.evaluate(()=>audio.dispatchEvent(new Event('ended')));await page.waitForFunction(()=>!sleepAtEnd&&audio.paused);
  await page.evaluate(()=>setSleep('15'));await page.evaluate(()=>{sleepDeadline=Date.now()-1;});await page.waitForFunction(()=>sleepDeadline===null);
  await page.locator('#settings-nav').click();await page.locator('#diagnostics-versions').filter({hasText:'Electron'}).waitFor();
  const exportPath=path.join(dir,'export.json');
  await app.evaluate(({dialog},file)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath:file});},exportPath);
  await page.locator('#diagnostics-export').click();await page.locator('#settings-status').filter({hasText:'Raport został zapisany'}).waitFor();
  const report=await fs.readFile(exportPath,'utf8');assert.equal(report.includes('synthetic-test-token'),false);assert.ok(report.includes('PLAYBACK_FAILED'));
  await page.locator('#settings-dialog .close').click();
  await page.locator('#language').click();await page.waitForFunction(()=>settings.language==='en');
  await page.locator('#queue-open').click();assert.equal(await page.locator('#queue-dialog h2').textContent(),'Queue');await page.locator('#queue-dialog .close').click();
  await page.locator('#language').click();await page.waitForFunction(()=>settings.language==='pl');
  await page.screenshot({path:'test-results/features.png'});
  assert.deepEqual(errors,[]);
 }finally{await app.close();}
 app=await launch(dir);
 try {
  const page=await ready(app);
  assert.deepEqual(await page.evaluate(()=>queue.map(x=>x.name)),['A','C','SLOW']);
  await page.locator('[data-view=bookmarks]').click();await page.locator('#items .card h3').filter({hasText:'A'}).waitFor();
  const state=await page.evaluate(()=>window.mixdesk.call('settings:get'));assert.equal(state.authenticated,false);assert.equal(state.history.length,0);assert.equal(state.bookmarks.length,1);
 }finally{await app.close();}
 // Closing the actual window must flush the latest position before app exit.
 const closeDir=path.resolve('test-results/close-'+randomUUID());await fs.mkdir(closeDir,{recursive:true});app=await launch(closeDir);
 try{
  const page=await ready(app);
  await app.evaluate(()=>{process.mainModule.require(process.cwd()+'/electron/ytdlp.cjs').Ytdlp.prototype.prepare=async function(url){
   const fs=process.mainModule.require('node:fs/promises'),path=process.mainModule.require('node:path');
   const b=Buffer.alloc(44+16000*90);b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(8000,24);b.writeUInt32LE(16000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(b.length-44,40);
   await fs.mkdir(this.cache,{recursive:true});const file=path.join(this.cache,'close.wav');await fs.writeFile(file,b);return {id:'close',file,size:b.length,url,title:'Close',duration:90};
  };});
  await page.evaluate(()=>play('https://example.com/close',{list:[],index:-1}));
  await page.evaluate(()=>{audio.currentTime=42;});await page.waitForFunction(()=>!audio.seeking);
  await page.evaluate(()=>{window.close();});await app.waitForEvent('close');
  const persisted=JSON.parse(await fs.readFile(path.join(closeDir,'settings.json'),'utf8'));assert.ok(persisted.positions['https://example.com/close']>=42);
 }finally{await app.close().catch(()=>{});}
 console.log('Feature integration passed: real WAV playback/resume, search, bookmarks, queue edits, busy guard, failed replacement, stale history, late login, sleep, diagnostics export and restart persistence.');
})().catch(error=>{console.error(error);process.exitCode=1;});
