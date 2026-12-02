const {_electron:electron}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs/promises');const path=require('node:path');const {randomUUID}=require('node:crypto');
const base='https://example.com/';const shows=['a','b','c'].map(name=>({name:name.toUpperCase(),url:base+name,key:'/'+name+'/',kind:'show',duration:90}));
async function launch(dir){const env={...process.env,MIXDESK_TEST_DATA:dir};delete env.ELECTRON_RUN_AS_NODE;return electron.launch({args:['.'],env});}
(async()=>{
 const dir=path.resolve('test-results/upgrade-'+randomUUID());await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'settings.json'),JSON.stringify({queue:shows,lastPlayed:shows[0],positions:{[base+'a']:20}}));
 let app=await launch(dir);
 try{
 const page=await app.firstWindow();await page.waitForFunction(()=>typeof version!=='undefined'&&version!==null);const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.evaluate(()=>{audio.muted=true;});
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

 await page.locator('#resume-last').click();await page.waitForFunction(()=>playing&&!busy);
 assert.equal(await page.evaluate(()=>queue.length),3);assert.equal(await page.evaluate(()=>queueIndex),0);assert.ok(await page.evaluate(()=>audio.currentTime>=20));
 await page.evaluate(async()=>{audio.pause();audio.currentTime=30;await savePosition();});
 assert.equal(await page.evaluate(()=>api('profile:public','https://evil.com/a').then(()=>null,e=>e.message)),'INVALID_PROFILE');
 await page.evaluate(async()=>{audio.currentTime=42;await savePosition();});assert.equal(await page.evaluate(async()=>(await api('settings:get')).positions[playing.url]),42);
 await page.locator('#playlists-open').click();await page.locator('#playlist-name').fill('Work');await page.locator('#playlist-create button').click();await page.waitForFunction(()=>settings.playlists?.length===1);
 await page.locator('#playlist-from-queue').click();await page.waitForFunction(()=>settings.playlists[0].tracks.length===3);
 await page.locator('#playlist-rename').fill('Focus');await page.locator('#playlist-rename-form button').click();await page.waitForFunction(()=>settings.playlists[0].name==='Focus');
 await page.locator('#playlist-items li').last().getByRole('button',{name:'W górę',exact:true}).click();await page.waitForFunction(()=>settings.playlists[0].tracks[1].name==='C');
 await page.locator('#playlists-dialog .close').click();
 await page.locator('#chapter-add').click();await page.locator('#chapter-note').fill('Great transition');await page.locator('#chapter-save').click();await page.waitForFunction(()=>settings.chapters?.length===1);assert.equal(await page.evaluate(()=>settings.chapters[0].seconds),42);
 await page.locator('#chapters-dialog .close').click();await page.evaluate(()=>{audio.currentTime=10;});await page.locator('#chapters-open').click();await page.locator('#chapter-items li').getByRole('button',{name:'Odtwórz',exact:true}).click();assert.ok(await page.evaluate(()=>audio.currentTime>=42));await page.waitForFunction(()=>!audio.paused);
 await page.locator('#settings-nav').click();await page.locator('#cache-usage').filter({hasText:'MiB'}).waitFor();assert.ok(await page.locator('#audio-output option').count()>=1);
 const file=path.join(dir,'library-export.json');await app.evaluate(({dialog},file)=>{dialog.showSaveDialog=async()=>({canceled:false,filePath:file});dialog.showOpenDialog=async()=>({canceled:false,filePaths:[file]});},file);
 await page.locator('#library-export').click();await page.locator('#settings-status').filter({hasText:'Raport został zapisany'}).waitFor();const exported=JSON.parse(await fs.readFile(file,'utf8'));assert.equal(exported.data.playlists[0].name,'Focus');assert.equal(JSON.stringify(exported).includes('token'),false);
 await page.locator('#library-import').click();await page.waitForFunction(()=>settings.playlists.length===2);assert.equal(await page.evaluate(()=>queue.length),3);
 await page.locator('#close-to-tray').check();await page.waitForFunction(()=>settings.closeToTray===true);await page.locator('#settings-dialog .close').click();
 await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].close());
 assert.equal(await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isVisible()),false);await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].show());
 await page.locator('#mini-open').click();await page.waitForFunction(()=>document.body.dataset.mini==='true');assert.equal(await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isAlwaysOnTop()),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await page.screenshot({path:'test-results/mini-player.png'});
 await page.locator('#mini-exit').click();await page.waitForFunction(()=>document.body.dataset.mini==='false');
 // The feed uses the real aggregation code with controlled Mixcloud responses.
 await app.evaluate(()=>{const req=process.mainModule.require.bind(process.mainModule);req(process.cwd()+'/electron/mixcloud.cjs').Mixcloud.prototype.request=async function(url){if(String(url)==='/creator/')return {username:'creator',name:'Creator',key:'/creator/'};return String(url).includes('/following/')?{data:[{username:'creator',name:'Creator',key:'/creator/'}]}:{data:[{url:'https://www.mixcloud.com/creator/new/',name:'New mix',created_time:'2026-11-25T12:00:00Z'}]};};});
 await page.evaluate(async()=>{await connected(await api('profile:public','creator'));});await page.locator('[data-view=feed]').click();await page.locator('#items .card h3').filter({hasText:'New mix'}).waitFor();assert.equal(await page.locator('.unheard').count(),1);
 // Sleep expiry cancels a pending change and leaves the previous show paused.
 await page.evaluate(()=>{globalThis.pendingSleepPlay=play('https://example.com/slow',{list:queue.slice(),index:1});});
 await app.evaluate(async()=>{while(!global.finishPrepare)await new Promise(r=>setTimeout(r,5));});
 await page.evaluate(()=>{setSleep('15');sleepDeadline=Date.now()-1;});await page.waitForFunction(()=>sleepDeadline===null);await app.evaluate(()=>global.finishPrepare());await page.evaluate(()=>pendingSleepPlay);assert.equal(await page.evaluate(()=>playing.url),base+'a');assert.equal(await page.evaluate(()=>audio.paused),true);
 // A failed disk write during activation must preserve the current session.
 await app.evaluate(()=>{const req=process.mainModule.require.bind(process.mainModule),Store=req(process.cwd()+'/electron/store.cjs').Store,save=Store.prototype.save;Store.prototype.save=function(patch){if(typeof patch==='function'&&patch(this.data).lastPlayed){Store.prototype.save=save;const error=new Error('disk');error.code='ENOSPC';return Promise.reject(error);}return save.call(this,patch);};});
 await page.evaluate(()=>play('https://example.com/c',{list:queue.slice(),index:2}));assert.equal(await page.evaluate(()=>playing.url),base+'a');assert.equal(await page.evaluate(()=>queueIndex),0);
 // Cancellation while the activation is waiting on persistence must roll back.
 await app.evaluate(()=>{const req=process.mainModule.require.bind(process.mainModule),Store=req(process.cwd()+'/electron/store.cjs').Store,save=Store.prototype.save;Store.prototype.save=async function(patch){if(typeof patch==='function'&&patch(this.data).lastPlayed){global.activationWaiting=true;await new Promise(r=>global.releaseActivation=r);}return save.call(this,patch);};});
 await page.evaluate(()=>{globalThis.pendingPlay=play('https://example.com/b',{list:queue.slice(),index:1});});await app.evaluate(async()=>{while(!global.activationWaiting)await new Promise(r=>setTimeout(r,5));});assert.equal(await page.locator('#status button').count(),0);await page.evaluate(()=>{++playGeneration;return api('player:cancel');});await app.evaluate(()=>global.releaseActivation());await page.evaluate(()=>pendingPlay);assert.equal(await page.evaluate(()=>playing.url),base+'a');assert.equal(await page.evaluate(()=>queueIndex),0);
 // Large lists render in bounded batches while filters still search every loaded item.
 const rendering=await page.evaluate(()=>{view='home';items=Array.from({length:2000},(_,i)=>({name:'Show '+i,url:'https://example.com/'+i,kind:'show'}));visibleCards=60;const start=performance.now();renderItems();return {ms:performance.now()-start,count:$('items').children.length};});assert.equal(rendering.count,60);console.log('Rendered first 60 / 2000 cards in '+rendering.ms.toFixed(1)+' ms');
 await page.locator('#show-loaded').click();assert.equal(await page.locator('#items .card').count(),120);
 await page.locator('#filter').fill('Show 1999');await page.locator('#items .card h3').filter({hasText:'Show 1999'}).waitFor();
 await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(940,690));await page.waitForFunction(()=>window.innerWidth<=940);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
 assert.deepEqual(errors,[]);await page.screenshot({path:'test-results/upgrade.png'});
 }finally{await app.close();}
 app=await launch(dir);try{const page=await app.firstWindow();await page.waitForFunction(()=>typeof version!=='undefined'&&version!==null);assert.equal(await page.evaluate(()=>queue.length),3);const state=await page.evaluate(()=>api('settings:get'));assert.equal(state.playlists.length,2);assert.equal(state.chapters.length,2);assert.equal(state.closeToTray,true);}finally{await app.close();}
 console.log('Upgrade integration passed: queue resume, failed login persistence, playlists, chapters, export/import, cache, output device enumeration, tray, mini player, feed, activation cancellation and restart.');
})().catch(e=>{console.error(e);process.exitCode=1;});
