const { app, BrowserWindow, ipcMain, protocol, net, safeStorage, shell, session, dialog, globalShortcut, Tray, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const { Store, tracks, positionUpdate } = require('./store.cjs');
const { Mixcloud } = require('./mixcloud.cjs');
const { Ytdlp } = require('./ytdlp.cjs');
const { username } = require('./domain.cjs');
const { serveAudio } = require('./media.cjs');
const { AuthSession } = require('./auth.cjs');
const { Diagnostics, errorCode } = require('./diagnostics.cjs');
const { Playback } = require('./playback.cjs');
const { FollowingFeed } = require('./feed.cjs');
const { exportLibrary, importLibrary } = require('./library.cjs');
const { normalizeSettings } = require('./store.cjs');
const { randomUUID } = require('node:crypto');
const { secureStorageAvailable } = require('./platform.cjs');
const appIcon = path.join(__dirname, '../assets', process.platform === 'win32' ? 'mixdesk.ico' : 'mixdesk.png');
protocol.registerSchemesAsPrivileged([{ scheme: 'mixdesk', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (process.env.MIXDESK_TEST_DATA) app.setPath('userData', process.env.MIXDESK_TEST_DATA);
let window, store, downloader, playback, diagnostics, tray;
let quitting = false, exitRequested = false, mini = false, normalBounds;
const auth = new AuthSession();
const mixcloud = new Mixcloud();
const feed = new FollowingFeed(mixcloud);
function accountChanged() { auth.changed(); feed.clear(); }
function handle(name, fn) {
  ipcMain.handle(name, async (event, payload) => {
    if (!window || window.isDestroyed() || event.senderFrame !== window.webContents.mainFrame || !event.senderFrame.url.startsWith('mixdesk://app/')) return { error: 'FORBIDDEN' };
    try { return { data: await fn(payload) }; } catch (e) {
      diagnostics.record(name, e);
      return { error: errorCode(e) };
    }
  });
}
async function connect(token, generation) {
  if (typeof token !== 'string' || !token.trim() || token.length > 4096) throw new Error('INVALID_REQUEST');
  generation ??= auth.begin();
  const profile = await mixcloud.profile('', token.trim());
  auth.assert(generation);
  if (!secureStorageAvailable(safeStorage)) throw new Error('ENCRYPTION_UNAVAILABLE');
  const encrypted = safeStorage.encryptString(token.trim()).toString('base64');
  await store.save(() => { auth.assert(generation); return { token: encrypted, profile }; });
  auth.assert(generation); accountChanged();
  return store.public();
}
const ownsLock = app.requestSingleInstanceLock();
if (!ownsLock) app.quit();
app.on('second-instance', () => { if (window && !window.isDestroyed()) { if (window.isMinimized()) window.restore(); window.show(); window.focus(); } });
if (ownsLock) app.whenReady().then(async () => {
  store = new Store(app.getPath('userData'), safeStorage);
  await store.pending;
  diagnostics = new Diagnostics(app.getPath('userData'));
  downloader = new Ytdlp(path.join(app.getPath('userData'), 'tools'), progress => { if (window && !window.isDestroyed()) window.webContents.send('progress', { ...progress, background: !!playback?.background && !playback.foreground }); });
  playback = new Playback(downloader, () => store.data);
  await fs.mkdir(downloader.dir, { recursive: true });
  try { await fs.access(downloader.exe); } catch {
    const bundled = app.isPackaged ? path.join(process.resourcesPath, downloader.target.executable) : path.join(__dirname, '../vendor', downloader.target.bundle);
    try { await fs.copyFile(bundled, downloader.exe); } catch (error) { diagnostics.record('tools:bundle', error); }
  }
  if (process.platform !== 'win32') {
    try { await fs.chmod(downloader.exe, 0o700); } catch (error) { diagnostics.record('tools:permissions', error); }
  }
  await downloader.clear();
  protocol.handle('mixdesk', async request => {
    const u = new URL(request.url);
    if (u.hostname === 'app' && u.pathname === '/mixdesk.png') return net.fetch(pathToFileURL(path.join(__dirname,'../assets/mixdesk.png')).href);
    const item = u.hostname === 'audio' ? playback.get(u.pathname.slice(1)) : null;
    if (item) { try { return await serveAudio(request, item.file); } catch (error) { diagnostics.record('player:stream', error); return new Response(null, { status: 404 }); } }
    const allowed = { '/': 'index.html', '/index.html': 'index.html', '/app.js': 'app.js', '/library.js':'library.js', '/styles.css': 'styles.css' };
    if (u.hostname !== 'app' || !Object.hasOwn(allowed, u.pathname)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(path.join(__dirname, '../ui', allowed[u.pathname])).href);
  });
  const ownWindow = wc => !!window && !window.isDestroyed() && wc === window.webContents && wc.getURL().startsWith('mixdesk://app/');
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback) => callback(permission === 'speaker-selection' && ownWindow(wc)));
  session.defaultSession.setPermissionCheckHandler((wc, permission, origin) => permission === 'speaker-selection' && ownWindow(wc) && origin.startsWith('mixdesk://app'));
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['https://*/*','http://*/*'] }, (details, callback) => {
    const url = new URL(details.url), host = url.hostname;
    const artworkHost = host === 'thumbnailer.mixcloud.com' || host.endsWith('.mixcloud.com') || host.endsWith('.mxcdn.net') || host.endsWith('.ytimg.com') || host.endsWith('.ggpht.com');
    callback({ cancel: url.protocol !== 'https:' || !artworkHost });
  });
  handle('settings:get', () => store.public());
  handle('settings:set', async data => {
    const patch = {};
    if (['pl','en'].includes(data?.language)) patch.language = data.language;
    if (['light','dark'].includes(data?.theme)) patch.theme = data.theme;
    if (Number.isFinite(data?.volume)) patch.volume = Math.min(1, Math.max(0, data.volume));
    if (typeof data?.closeToTray === 'boolean') patch.closeToTray = data.closeToTray;
    if (typeof data?.audioOutput === 'string' && data.audioOutput.length <= 4096) patch.audioOutput = data.audioOutput;
    if (typeof data?.prefetch === 'boolean') patch.prefetch = data.prefetch;
    if (Number.isFinite(data?.cacheLimitMiB)) patch.cacheLimitMiB = data.cacheLimitMiB;
    if (patch.cacheLimitMiB !== undefined) playback.validateLimit(Math.max(128, Math.min(4096, patch.cacheLimitMiB)));
    await store.save(patch);
    if (patch.prefetch === false) await playback.prefetch(null);
    return store.public();
  });
  handle('profile:public', async name => {
    const generation = auth.begin();
    const profile = await mixcloud.profile(username(name));
    await store.save(() => { auth.assert(generation); return { token: null, profile }; });
    auth.assert(generation); accountChanged(); return store.public();
  });
  handle('auth:token', token => connect(token));
  handle('auth:developer-panel', async () => {
    await shell.openExternal('https://www.mixcloud.com/developers/');
    return true;
  });
  async function exchangeCode(code, credentials) {
    const params=new URLSearchParams({grant_type:'authorization_code',client_id:credentials.clientId,client_secret:credentials.secret,code,redirect_uri:credentials.redirectUri,code_verifier:credentials.verifier});
    credentials.secret='';credentials.verifier='';
    let response;
    try {response=await fetch('https://www.mixcloud.com/oauth/access_token/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:params,signal:AbortSignal.timeout(25000),redirect:'error'});}
    catch(error){throw new Error(error.name==='TimeoutError'?'TIMEOUT':'NETWORK');}
    finally{params.delete('client_secret');params.delete('code');params.delete('code_verifier');}
    auth.assert(credentials.generation);
    if(!response.ok)throw new Error('AUTH_EXPIRED');
    const data=await response.json();return connect(data.access_token,credentials.generation);
  }
  handle('auth:start', async data => {
    if (!data || typeof data.clientId !== 'string' || !/^[\w-]{1,200}$/.test(data.clientId) || typeof data.secret !== 'string' || !data.secret.trim() || data.secret.length > 4096) throw new Error('OAUTH_CONFIG');
    await store.save({clientId:data.clientId});
    const url=await auth.startLoopback(data.clientId,data.secret.trim(),async(code,credentials)=>{
      try{const state=await exchangeCode(code,credentials);if(window&&!window.isDestroyed())window.webContents.send('account-result',{data:state});}
      catch(error){diagnostics.record('auth:callback',error);if(window&&!window.isDestroyed())window.webContents.send('account-result',{error:errorCode(error)});}
    });
    try{await shell.openExternal(url);}catch(error){auth.begin();throw error;}return true;
  });
  handle('auth:code', async code => {
    if(typeof code!=='string'||!code.trim()||code.length>4096)throw new Error('INVALID_REQUEST');
    return exchangeCode(code.trim(),auth.take());
  });
  handle('auth:logout', async () => { auth.begin(); accountChanged(); await store.save({ token: null, profile: null, history: [], positions: {}, lastPlayed: null, listened: [] }); return store.public(); });
  handle('library:page', data => mixcloud.page({ ...data, name: store.data.profile?.username || store.data.profile?.key?.split('/')[1] }, store.readSecret('token')));
  handle('library:feed', data => feed.page({name:store.data.profile?.username || store.data.profile?.key?.split('/')[1],...data},store.readSecret('token')));
  handle('library:search', data => mixcloud.search(data, store.readSecret('token')));
  handle('library:bookmark', async data => {
    if (!data || typeof data.remove !== 'boolean') throw new Error('INVALID_REQUEST');
    const item = tracks([data.item])[0]; if (!item) throw new Error('INVALID_REQUEST');
    await store.save(state => ({ bookmarks: data.remove ? state.bookmarks.filter(x => x.url !== item.url) : [item, ...state.bookmarks.filter(x => x.url !== item.url)].slice(0, 200) }));
    return store.public();
  });
  handle('queue:save', async data => { if (!Array.isArray(data) || data.length > 200) throw new Error('INVALID_REQUEST'); await store.save({ queue: tracks(data) }); return true; });
  handle('player:prepare', async url => {
    const accountGeneration = auth.accountGeneration;
    const item = await playback.prepare(url);
    item.accountGeneration = accountGeneration;
    const { file, size, intent, accountGeneration: privateGeneration, ...data } = item;
    return { ...data, source: 'mixdesk://audio/' + item.id, position: store.data.positions[item.url] || 0 };
  });
  handle('player:activate', async id => {
    const item = playback.staged;
    if (!item || item.id !== id) throw new Error('INVALID_REQUEST');
    playback.assertStaged(id);
    const generation = item.accountGeneration, track = tracks([item])[0];
    const previous = { lastPlayed: store.data.lastPlayed, history: store.data.history, listened:store.data.listened };
    await store.save(state => { playback.assertStaged(id); return generation === auth.accountGeneration ? { listened:[item.url,...state.listened.filter(x=>x!==item.url)].slice(0,1000), lastPlayed: track, history: [track, ...state.history.filter(x => x.url !== item.url)].slice(0, 50) } : {}; });
    try { await playback.activate(id); }
    catch (error) { await store.save(() => generation === auth.accountGeneration ? previous : {}); throw error; }
    return true;
  });
  handle('player:position', async data => {
    const item = playback.current;
    if (!item || data?.url !== item.url || !Number.isFinite(data.seconds) || data.seconds < 0 || data.seconds > 7 * 86400) throw new Error('INVALID_REQUEST');
    const generation = item.accountGeneration;
    await store.save(state => generation === auth.accountGeneration ? { positions: positionUpdate(state.positions, item.url, data.ended ? 0 : data.seconds) } : {});
    return true;
  });
  handle('playlists:save', async data => {
    if (!data || typeof data.name !== 'string' || !data.name.trim() || data.name.trim().length>120 || !Array.isArray(data.tracks) || data.tracks.length>200) throw new Error('INVALID_REQUEST');
    const id=data.id || randomUUID();
    await store.save(state=>{
      if (data.id && !state.playlists.some(p=>p.id===id)) throw new Error('NOT_FOUND');
      if (!data.id && state.playlists.length>=50) throw new Error('INVALID_REQUEST');
      const item={id,name:data.name.trim(),tracks:tracks(data.tracks)};
      return {playlists:data.id?state.playlists.map(p=>p.id===id?item:p):[...state.playlists,item]};
    }); return store.public();
  });
  handle('playlists:remove', async id=>{await store.save(state=>({playlists:state.playlists.filter(p=>p.id!==id)}));return store.public();});
  handle('chapters:save', async data=>{
    const item=playback.current;
    if (!item || data?.url!==item.url || typeof data.note!=='string' || data.note.length>500 || !Number.isFinite(data.seconds) || data.seconds<0 || data.seconds>604800) throw new Error('INVALID_REQUEST');
    await store.save(state=>{if(state.chapters.length>=1000)throw new Error('INVALID_REQUEST');return {chapters:[...state.chapters,{id:randomUUID(),url:item.url,name:item.title,seconds:Math.floor(data.seconds),note:data.note.trim()}]};});return store.public();
  });
  handle('chapters:remove', async id=>{await store.save(state=>({chapters:state.chapters.filter(p=>p.id!==id)}));return store.public();});
  handle('library:export', async()=>{
    const result=await dialog.showSaveDialog(window,{defaultPath:'MixDesk-library.json',filters:[{name:'JSON',extensions:['json']}]});
    if(result.canceled || !result.filePath)return false;
    await fs.writeFile(result.filePath,JSON.stringify(exportLibrary(store.data),null,2),{mode:0o600});return true;
  });
  handle('library:import', async()=>{
    const result=await dialog.showOpenDialog(window,{properties:['openFile'],filters:[{name:'JSON',extensions:['json']}]});
    if(result.canceled || !result.filePaths[0])return null;
    const file=result.filePaths[0];if((await fs.stat(file)).size>16*1024**2)throw new Error('INVALID_DATA');
    const value=JSON.parse(await fs.readFile(file,'utf8'));
    await store.save(state=>importLibrary(value,state,normalizeSettings));return store.public();
  });
  handle('cache:stats', async()=>{
    const files=await fs.readdir(downloader.cache);let bytes=0;
    for(const file of files){const stat=await fs.stat(path.join(downloader.cache,file)).catch(()=>null);if(stat?.isFile())bytes+=stat.size;}
    const disk=await fs.statfs(downloader.cache);
    return {bytes,currentBytes:playback.current?.size || 0,nextBudget:Math.max(0,playback.budget()),limitBytes:store.data.cacheLimitMiB*1024**2,freeBytes:disk.bavail*disk.bsize,minimumMiB:Math.max(128,Math.ceil(((playback.current?.size || 0)+1024**2)/1024**2))};
  });
  handle('window:mini', ()=>toggleMini());
  handle('window:hide', ()=>{window.hide();return true;});
  handle('app:quit', ()=>{exitRequested=true;window.close();return true;});
  handle('player:prefetch', async url => { await playback.prefetch(url); return true; });
  handle('player:discard', id => playback.discard(id));
  handle('player:cancel', () => playback.cancel());
  handle('tools:version', () => downloader.version());
  handle('tools:update', async () => { if (playback.foreground) throw new Error('BUSY'); await playback.prefetch(null); return downloader.update(); });
  handle('cache:clear', () => playback.clear());
  const report = () => diagnostics.report({ app: app.getVersion(), electron: process.versions.electron, chromium: process.versions.chrome, node: process.versions.node, ytdlp: downloader.installedVersion || null });
  handle('diagnostics:get', report);
  handle('diagnostics:export', async () => {
    const result = await dialog.showSaveDialog(window, { defaultPath: 'MixDesk-diagnostics.json', filters: [{ name: 'JSON', extensions: ['json'] }] });
    if (result.canceled || !result.filePath) return false;
    await fs.writeFile(result.filePath, JSON.stringify(report(), null, 2)); return true;
  });
  app.setAppUserModelId('pl.mixdesk.player');
  window = new BrowserWindow({ width: 1280, height: 860, minWidth: 940, minHeight: 690, title: 'MixDesk', icon: appIcon, backgroundColor: '#11141c', autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  let closeReady = false, closing = false;
  window.on('close', event => {
    if (closeReady || quitting) return;
    if (store.data.closeToTray && !exitRequested) { event.preventDefault(); window.hide(); return; }
    event.preventDefault();
    if (closing) return;
    closing = true;
    const finish = () => { clearTimeout(timeout); ipcMain.removeListener('player:flushed',flushed); closeReady = true; if (!window.isDestroyed()) window.close(); };
    const flushed = event => { if (event.sender === window.webContents && event.senderFrame === window.webContents.mainFrame) finish(); };
    const timeout = setTimeout(finish,3000);
    ipcMain.on('player:flushed',flushed);
    window.webContents.send('player:flush');
  });
  function toggleMini() {
    mini=!mini;
    if(mini){normalBounds=window.getBounds();window.setMinimumSize(420,160);window.setSize(520,190);window.setAlwaysOnTop(true);}
    else {window.setMinimumSize(940,690);window.setAlwaysOnTop(false);window.setBounds(normalBounds || {width:1280,height:860});}
    window.show();window.webContents.send('window-mode',mini);return mini;
  }
  tray=new Tray(appIcon);tray.setToolTip('MixDesk');
  const show=()=>{window.show();if(window.isMinimized())window.restore();window.focus();};
  tray.on('double-click',show);
  tray.on('click',show);
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:'MixDesk',click:show},
    {label:'Play / Pause',click:()=>window.webContents.send('media-key','toggle')},
    {label:'Previous',click:()=>window.webContents.send('media-key','previous')},
    {label:'Next',click:()=>window.webContents.send('media-key','next')},
    {label:'Mini player',click:toggleMini},{type:'separator'},
    {label:'Quit / Zakończ',click:()=>{exitRequested=true;window.close();}}
  ]));
  for (const [key, action] of [['MediaPlayPause','toggle'],['MediaNextTrack','next'],['MediaPreviousTrack','previous']]) globalShortcut.register(key, () => { if (window && !window.isDestroyed()) window.webContents.send('media-key', action); });
  await window.loadURL('mixdesk://app/');
}).catch(error => { diagnostics?.record('app:startup', error); dialog.showErrorBox('MixDesk', 'Nie można uruchomić aplikacji / Cannot start application: ' + errorCode(error)); app.quit(); });
app.on('window-all-closed', () => app.quit());
app.on('before-quit', event => {
  if (quitting || !ownsLock) return;
  if (!exitRequested && window && !window.isDestroyed()) { event.preventDefault(); exitRequested=true; window.close(); return; }
  event.preventDefault(); quitting = true; auth.begin(); tray?.destroy(); globalShortcut.unregisterAll(); playback?.cancel();
  Promise.allSettled([store?.pending, diagnostics?.pending, downloader?.drain()]).finally(() => app.quit());
});
