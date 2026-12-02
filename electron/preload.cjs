const { contextBridge, ipcRenderer } = require('electron');
const channels = new Set(['window:mini','window:hide','app:quit','playlists:save','playlists:remove','chapters:save','chapters:remove','library:export','library:import','library:feed','cache:stats','settings:get','settings:set','profile:public','auth:token','auth:start','auth:code','auth:logout','auth:developer-panel','library:page','library:search','library:bookmark','queue:save','player:prepare','player:activate','player:position','player:prefetch','player:discard','player:cancel','tools:version','tools:update','cache:clear','diagnostics:get','diagnostics:export']);
contextBridge.exposeInMainWorld('mixdesk', {
  call: async (channel, data) => {
    if (!channels.has(channel)) throw new Error('FORBIDDEN');
    const result = await ipcRenderer.invoke(channel, data);
    if (result.error) throw new Error(result.error);
    return result.data;
  },
  onAccount: callback => { const listener=(_event,value)=>callback(value);ipcRenderer.on('account-result',listener);return ()=>ipcRenderer.removeListener('account-result',listener); },
  onWindowMode: callback => { const listener=(_event,value)=>callback(value);ipcRenderer.on('window-mode',listener);return ()=>ipcRenderer.removeListener('window-mode',listener); },
  onProgress: callback => { const listener = (_event, value) => callback(value); ipcRenderer.on('progress', listener); return () => ipcRenderer.removeListener('progress', listener); },
  onMediaKey: callback => { const listener = (_event, value) => callback(value); ipcRenderer.on('media-key', listener); return () => ipcRenderer.removeListener('media-key', listener); },
  onFlush: callback => { const listener = async () => { try { await callback(); } finally { ipcRenderer.send('player:flushed'); } }; ipcRenderer.on('player:flush',listener); return () => ipcRenderer.removeListener('player:flush',listener); }
});
