const { randomUUID } = require('node:crypto');
const { webUrl } = require('./domain.cjs');
const list = value => Array.isArray(value) ? value : [];
const label = (value, max = 120) => typeof value === 'string' ? value.trim().slice(0, max) : '';
function playlists(value, tracks) {
  const seen = new Set();
  return list(value).slice(0, 50).flatMap(p => {
    if (!p || !label(p.name) || typeof p.id !== 'string' || !/^[\w-]{1,80}$/.test(p.id) || seen.has(p.id)) return [];
    seen.add(p.id); return [{ id: p.id, name: label(p.name), tracks: tracks(p.tracks) }];
  });
}
function chapters(value) {
  const seen = new Set();
  return list(value).slice(-1000).flatMap(p => {
    try {
      if (!p || !/^[\w-]{1,80}$/.test(p.id) || seen.has(p.id) || !Number.isFinite(p.seconds) || p.seconds < 0 || p.seconds > 604800) return [];
      const url = webUrl(p.url); seen.add(p.id);
      return [{ id:p.id, url, seconds:Math.round(p.seconds), note:label(p.note, 500), name:label(p.name, 4096) }];
    } catch { return []; }
  });
}
function urls(value) { return [...new Set(list(value).slice(-1000).flatMap(x => { try { return [webUrl(x)]; } catch { return []; } }))]; }
function exportLibrary(state) {
  return { format:'mixdesk-library', version:1, exportedAt:new Date().toISOString(), data:{
    playlists:state.playlists, bookmarks:state.bookmarks, chapters:state.chapters, queue:state.queue,
    positions:state.positions, lastPlayed:state.lastPlayed,
    preferences:{ language:state.language, theme:state.theme, volume:state.volume, prefetch:state.prefetch, cacheLimitMiB:state.cacheLimitMiB }
  } };
}
function importLibrary(value, state, normalize) {
  if (!value || value.format !== 'mixdesk-library' || value.version !== 1 || !value.data || typeof value.data !== 'object' || Array.isArray(value.data)) throw new Error('INVALID_DATA');
  const d=value.data;
  for (const key of ['playlists','bookmarks','chapters','queue']) if (d[key] !== undefined && !Array.isArray(d[key])) throw new Error('INVALID_DATA');
  if ((d.playlists?.length || 0)>50 || (d.chapters?.length || 0)>1000 || (d.bookmarks?.length || 0)>200 || (d.queue?.length || 0)>200) throw new Error('INVALID_DATA');
  const clean=normalize({...d,...d.preferences});
  // Merge personal collections; keep the current session and account intact.
  const importedPlaylists=clean.playlists.map(p=>({...p,id:randomUUID()}));
  if (state.playlists.length+importedPlaylists.length>50 || state.chapters.length+clean.chapters.length>1000) throw new Error('INVALID_DATA');
  const bookmarks=[...state.bookmarks,...clean.bookmarks].filter((x,i,a)=>a.findIndex(y=>y.url===x.url)===i);
  if (bookmarks.length>200) throw new Error('INVALID_DATA');
  return { playlists:[...state.playlists,...importedPlaylists], bookmarks,
    chapters:[...state.chapters,...clean.chapters.map(p=>({...p,id:randomUUID()}))],
    language:clean.language,theme:clean.theme,volume:clean.volume,
    // Restore exported queue only if no session would be replaced.
    ...(state.queue.length ? {} : {queue:clean.queue}),
    positions:{...clean.positions,...state.positions},lastPlayed:state.lastPlayed || clean.lastPlayed };
}
module.exports={playlists,chapters,urls,exportLibrary,importLibrary};
