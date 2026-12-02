words.pl.showLoaded='Pokaż kolejne wczytane';words.en.showLoaded='Show more loaded results';
Object.assign(words.pl, {feed:'Nowe miksy',playlists:'Playlisty',chapters:'Fragmenty',miniPlayer:'Mini-odtwarzacz',fullPlayer:'Pełne okno',markTime:'Zapisz fragment',cacheUsage:'Wykorzystanie cache',audioOutput:'Urządzenie audio',defaultOutput:'Domyślne urządzenie systemowe',closeToTray:'Zamykaj do zasobnika',hideToTray:'Ukryj w zasobniku',quitApp:'Zakończ aplikację',backupLibrary:'Kopia biblioteki',importHint:'Import scala playlisty i zakładki. Nie zastępuje aktywnej kolejki ani konta.',exportLibrary:'Eksportuj bibliotekę',importLibrary:'Importuj bibliotekę',imported:'Biblioteka została zaimportowana.',playlistName:'Nazwa playlisty',createPlaylist:'Utwórz',selectPlaylist:'Wybierz playlistę',rename:'Zmień nazwę',addSelected:'Dodaj wybrany miks',saveQueue:'Dodaj kolejkę',playPlaylist:'Odtwórz playlistę',deletePlaylist:'Usuń playlistę',addPlaylist:'Dodaj do playlisty',note:'Notatka',saveFragment:'Zapisz fragment',noPlaying:'Najpierw uruchom miks.',emptyPlaylist:'Playlista jest pusta.',emptyChapters:'Brak zapisanych fragmentów.',unheard:'Nieodsłuchany',partialFeed:'Pokazano dostępne nowe miksy. Sprawdzono maksymalnie 150 twórców i po 5 najnowszych miksów; część wyników może być niedostępna.',used:'Użyte',freeDisk:'Wolne na dysku',nextBudget:'Budżet następnego miksu',currentAudio:'Bieżące audio',minimumLimit:'Minimalny limit',outputUnavailable:'Urządzenie jest niedostępne. Wybrano domyślne wyjście systemowe.',outputUnsupported:'Wybór urządzenia audio nie jest dostępny w tym środowisku.'});
Object.assign(words.en, {feed:'New shows',playlists:'Playlists',chapters:'Fragments',miniPlayer:'Mini player',fullPlayer:'Full window',markTime:'Save fragment',cacheUsage:'Cache usage',audioOutput:'Audio output',defaultOutput:'System default output',closeToTray:'Close to system tray',hideToTray:'Hide in tray',quitApp:'Quit application',backupLibrary:'Library backup',importHint:'Import merges playlists and bookmarks. It keeps your active queue and account.',exportLibrary:'Export library',importLibrary:'Import library',imported:'Library imported.',playlistName:'Playlist name',createPlaylist:'Create',selectPlaylist:'Select playlist',rename:'Rename',addSelected:'Add selected show',saveQueue:'Add queue',playPlaylist:'Play playlist',deletePlaylist:'Delete playlist',addPlaylist:'Add to playlist',note:'Note',saveFragment:'Save fragment',noPlaying:'Start a show first.',emptyPlaylist:'This playlist is empty.',emptyChapters:'No saved fragments.',unheard:'Unheard',partialFeed:'Showing available new shows. Checked up to 150 creators and 5 recent shows each; some results may be unavailable.',used:'Used',freeDisk:'Free disk space',nextBudget:'Next show budget',currentAudio:'Current audio',minimumLimit:'Minimum limit',outputUnavailable:'Device unavailable. Using the system default output.',outputUnsupported:'Audio output selection is unavailable in this environment.'});
let selectedPlaylistId=null, pendingPlaylistItem=null, chapterTarget=null;
const selectedPlaylist=()=>settings.playlists?.find(x=>x.id===selectedPlaylistId);
function translateLibrary(){
 $('close-to-tray').checked=settings.closeToTray===true;
 renderPlaylists();renderChapters();
}
function openPlaylists(item=null){pendingPlaylistItem=item || (playing?{...playing,name:playing.title}:null);renderPlaylists();$('playlists-dialog').showModal();}
function renderPlaylists(){
 const select=$('playlist-select');select.replaceChildren();
 for(const p of settings.playlists || []){const option=document.createElement('option');option.value=p.id;option.textContent=p.name;select.append(option);}
 if(!selectedPlaylist())selectedPlaylistId=settings.playlists?.[0]?.id || null;
 select.value=selectedPlaylistId || '';const p=selectedPlaylist();
 $('playlist-rename').value=p?.name || ''; $('playlist-summary').textContent=p?`${p.tracks.length} / 200`:t('emptyPlaylist');
 for(const id of ['playlist-add','playlist-from-queue','playlist-play','playlist-delete'])$(id).disabled=!p || busy;
 $('playlist-add').disabled ||= !pendingPlaylistItem;
 $('playlist-rename-form').hidden=!p;
 const list=$('playlist-items');list.replaceChildren();
 for(const [index,item] of (p?.tracks || []).entries()){
  const row=document.createElement('li');row.className='queue-row';const text=document.createElement('span');text.textContent=item.name || item.url;
  const start=actionButton('▶','play',()=>{play(item.url,{list:p.tracks.slice(),index});$('playlists-dialog').close();});
  const move=delta=>{const next=p.tracks.slice();[next[index],next[index+delta]]=[next[index+delta],next[index]];savePlaylist({...p,tracks:next});};
  const up=actionButton('↑','moveUp',()=>move(-1)),down=actionButton('↓','moveDown',()=>move(1));up.disabled=index===0;down.disabled=index===p.tracks.length-1;
  const remove=actionButton('×','remove',()=>savePlaylist({...p,tracks:p.tracks.filter((_,i)=>i!==index)}));
  row.append(text,start,up,down,remove);list.append(row);
 }
}
let collectionBusy=false;
async function savePlaylist(data){
 if(collectionBusy)return;collectionBusy=true;
 try{const state=await api('playlists:save',data);settings.playlists=state.playlists;selectedPlaylistId=data.id || state.playlists.at(-1).id;renderPlaylists();$('playlist-status').textContent='';}
 catch(e){$('playlist-status').textContent=message(e);}finally{collectionBusy=false;}
}
$('playlists-open').onclick=()=>openPlaylists();
$('playlist-select').onchange=e=>{selectedPlaylistId=e.target.value;renderPlaylists();};
$('playlist-create').onsubmit=async e=>{e.preventDefault();await savePlaylist({name:$('playlist-name').value,tracks:pendingPlaylistItem?[pendingPlaylistItem]:[]});$('playlist-name').value='';};
$('playlist-rename-form').onsubmit=e=>{e.preventDefault();const p=selectedPlaylist();if(p)savePlaylist({...p,name:$('playlist-rename').value});};
$('playlist-add').onclick=()=>{const p=selectedPlaylist();if(p&&pendingPlaylistItem&&!p.tracks.some(x=>x.url===pendingPlaylistItem.url))savePlaylist({...p,tracks:[...p.tracks,pendingPlaylistItem]});};
$('playlist-from-queue').onclick=()=>{const p=selectedPlaylist();if(p)savePlaylist({...p,tracks:[...p.tracks,...queue.filter(x=>!p.tracks.some(y=>y.url===x.url))]});};
$('playlist-play').onclick=()=>{const p=selectedPlaylist();if(p?.tracks.length){play(p.tracks[0].url,{list:p.tracks.slice(),index:0});$('playlists-dialog').close();}};
$('playlist-delete').onclick=async()=>{if(collectionBusy)return;collectionBusy=true;try{const state=await api('playlists:remove',selectedPlaylistId);settings.playlists=state.playlists;renderPlaylists();}catch(e){$('playlist-status').textContent=message(e);}finally{collectionBusy=false;}};
function openChapters(capture=false){
 chapterTarget=capture&&playing&&!busy?{url:playing.url,seconds:audio.currentTime,name:playing.title}:null;
 $('chapter-note').value='';renderChapters();$('chapters-dialog').showModal();
}
function renderChapters(){
 $('chapter-form').hidden=!chapterTarget;$('chapter-target').textContent=chapterTarget?`${chapterTarget.name} · ${time(chapterTarget.seconds)}`:'';
 const list=$('chapter-items');list.replaceChildren();
 for(const chapter of settings.chapters || []){
  const row=document.createElement('li');row.className='queue-row';const text=document.createElement('span');text.textContent=`${chapter.name} · ${time(chapter.seconds)} · ${chapter.note}`;
  const start=actionButton('▶','play',()=>{if(playing?.url===chapter.url&&!busy&&Number.isFinite(audio.duration)){audio.currentTime=Math.min(chapter.seconds,Math.max(0,audio.duration-0.1));savePosition();audio.play().catch(()=>status(t('error').MEDIA));}else play(chapter.url,{list:queue.slice(),index:queue.findIndex(x=>x.url===chapter.url),position:chapter.seconds});$('chapters-dialog').close();});
  const remove=actionButton('×','remove',async()=>{try{const state=await api('chapters:remove',chapter.id);settings.chapters=state.chapters;renderChapters();}catch(e){$('chapter-status').textContent=message(e);}});
  row.append(text,start,remove);list.append(row);
 }
 if(!list.children.length){const row=document.createElement('li');row.textContent=t('emptyChapters');list.append(row);}
}
$('chapters-open').onclick=()=>openChapters();
$('chapter-add').onclick=()=>{if(!playing||busy){status(t('noPlaying'));return;}openChapters(true);};
$('chapter-form').onsubmit=async e=>{e.preventDefault();if(!chapterTarget)return;$('chapter-save').disabled=true;try{const state=await api('chapters:save',{...chapterTarget,note:$('chapter-note').value});settings.chapters=state.chapters;chapterTarget=null;renderChapters();}catch(e){$('chapter-status').textContent=message(e);}finally{$('chapter-save').disabled=false;}};
const mib=n=>`${(n/1024**2).toFixed(1)} MiB`;
async function refreshCache(){try{const s=await api('cache:stats');$('cache-usage').textContent=`${t('used')}: ${mib(s.bytes)} / ${mib(s.limitBytes)} · ${t('currentAudio')}: ${mib(s.currentBytes)} · ${t('nextBudget')}: ${mib(s.nextBudget)} · ${t('freeDisk')}: ${mib(s.freeBytes)} · ${t('minimumLimit')}: ${s.minimumMiB} MiB`;}catch(e){$('cache-usage').textContent=message(e);}}
$('cache-refresh').onclick=refreshCache;
$('library-export').onclick=async()=>{try{if(await api('library:export'))$('settings-status').textContent=t('exported');}catch(e){$('settings-status').textContent=message(e);}};
$('library-import').onclick=async()=>{if(busy)return;try{const state=await api('library:import');if(state){settings=state;queue=state.queue;queueIndex=queue.findIndex(x=>x.url===(playing?.url || state.lastPlayed?.url));audio.volume=state.volume;$('volume').value=state.volume;translate();await load();$('settings-status').textContent=t('imported');}}catch(e){$('settings-status').textContent=message(e);}};
$('close-to-tray').onchange=e=>preference({closeToTray:e.target.checked});
$('hide-tray').onclick=()=>api('window:hide').catch(e=>status(message(e)));
$('quit-app').onclick=()=>api('app:quit').catch(e=>status(message(e)));
function setMini(value){document.body.dataset.mini=String(value);}
$('mini-open').onclick=$('mini-exit').onclick=()=>api('window:mini').then(setMini).catch(e=>status(message(e)));
window.mixdesk.onWindowMode(setMini);
async function refreshOutputs(){
 const select=$('audio-output');select.replaceChildren();const option=document.createElement('option');option.value='';option.textContent=t('defaultOutput');select.append(option);
 if(typeof audio.setSinkId!=='function'||!navigator.mediaDevices?.enumerateDevices){select.disabled=true;$('audio-status').textContent=t('outputUnsupported');return;}
 try{const devices=await navigator.mediaDevices.enumerateDevices();let i=0;for(const device of devices.filter(d=>d.kind==='audiooutput'&&d.deviceId&&d.deviceId!=='default')){const option=document.createElement('option');option.value=device.deviceId;option.textContent=device.label || `Audio ${++i}`;select.append(option);}select.value=audio.sinkId || '';}catch(e){$('audio-status').textContent=t('outputUnavailable');}
}
async function restoreOutput(){if(!settings.audioOutput||typeof audio.setSinkId!=='function')return;try{await audio.setSinkId(settings.audioOutput);}catch{await audio.setSinkId('').catch(()=>{});$('audio-status').textContent=t('outputUnavailable');await preference({audioOutput:''});}}
$('audio-refresh').onclick=refreshOutputs;
$('audio-output').onchange=async e=>{try{await audio.setSinkId(e.target.value);await preference({audioOutput:e.target.value});$('audio-status').textContent='';}catch{$('audio-status').textContent=t('outputUnavailable');await audio.setSinkId('').catch(()=>{});await preference({audioOutput:''});refreshOutputs();}};
navigator.mediaDevices?.addEventListener('devicechange',async()=>{if(audio.sinkId){try{const devices=await navigator.mediaDevices.enumerateDevices();if(!devices.some(d=>d.deviceId===audio.sinkId))throw new Error();}catch{await audio.setSinkId('').catch(()=>{});await preference({audioOutput:''});$('audio-status').textContent=t('outputUnavailable');}}if($('settings-dialog').open)refreshOutputs();});

words.pl.oauthHint='Dla własnej aplikacji OAuth. Zarejestruj adres powrotu http://127.0.0.1/callback w panelu Mixcloud. Logowanie otworzy się w przeglądarce i automatycznie wróci do MixDesk. Dane są przechowywane w pamięci do 5 minut; połączenie używa PKCE.';
words.en.oauthHint='For your own OAuth application. Register http://127.0.0.1/callback in the Mixcloud dashboard. Sign in through your browser and return automatically to MixDesk. Credentials stay in memory for up to 5 minutes; the flow uses PKCE.';
words.pl.codeReady='Zaloguj się w przeglądarce. MixDesk odbierze odpowiedź automatycznie.';
words.en.codeReady='Sign in through your browser. MixDesk will receive the response automatically.';
window.mixdesk.onAccount(result=>{if(result.error)$('account-status').textContent=message(new Error(result.error));else connected(result.data).catch(e=>status(message(e)));});
