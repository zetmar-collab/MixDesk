const $ = id => document.getElementById(id);
const api = (name, data) => window.mixdesk.call(name, data);
const words = {
 pl: { developerPanel:'Otwórz panel deweloperski Mixcloud ↗', brandTagline:'TWOJA OSOBISTA CZĘSTOTLIWOŚĆ', recordTagline:'ZNAJDŹ SWOJĄ CZĘSTOTLIWOŚĆ', library:'Twoja biblioteka', home:'Start', favorites:'Polubione', following:'Obserwowani', history:'Ostatnio słuchane', settings:'Ustawienia', checking:'Sprawdzanie…', guest:'Twoje konto', connect:'Połącz z Mixcloud', playLink:'Odtwórz link', urlHint:'Mixcloud, YouTube i inne serwisy obsługiwane przez yt-dlp.', eyebrow:'TWÓJ RYTM. TWOJE MIEJSCE.', heroTitle:'Daj się ponieść\ndobrym dźwiękom.', heroText:'Ulubione miksy i twórcy. Wszystko w jednym miejscu,\nbez otwierania kolejnych kart.', connectLibrary:'Połącz swoją bibliotekę', explore:'ODKRYWAJ DŹWIĘKI', popular:'Odkryj nowe brzmienia', refresh:'Odśwież ↻', back:'← Obserwowani', loadMore:'Wczytaj więcej', nothingPlaying:'Czas na dobry miks', selectTrack:'Wybierz utwór lub wklej link', settingsHint:'Dostosuj MixDesk do siebie.', appearance:'Wygląd', dark:'Ciemny', light:'Jasny', interfaceLanguage:'Język interfejsu', engine:'Silnik odtwarzania', update:'Zainstaluj / aktualizuj', updateHint:'Oficjalne wydanie yt-dlp. Integralność pliku sprawdzana przez SHA-256.', cache:'Pamięć podręczna audio', cacheHint:'Bieżący utwór pozostaje dostępny.', clear:'Wyczyść', independent:'Niezależna aplikacja. Nie jest produktem Mixcloud.', yourMixcloud:'Twój Mixcloud', accountHint:'Połącz konto przez OAuth lub przeglądaj publiczną bibliotekę.', publicProfile:'Publiczny profil', loadProfile:'Wczytaj profil', publicHint:'Podaj nazwę użytkownika lub adres profilu. To nie loguje do konta.', oauthTitle:'Zaloguj się przez Mixcloud OAuth', oauthHint:'Dla własnej aplikacji OAuth: wpisz Client ID i Client Secret z panelu deweloperskiego Mixcloud. Logowanie otworzy się w przeglądarce, która wyświetli kod do skopiowania. Sekret pozostaje tylko w pamięci przez 5 minut.', browserLogin:'Otwórz logowanie w przeglądarce', authCode:'Kod autoryzacyjny', login:'Zaloguj', tokenTitle:'Połącz istniejącym tokenem dostępu', tokenHint:'Token zostanie zaszyfrowany przez systemowy magazyn kluczy (Windows DPAPI, GNOME Keyring lub KWallet).', logout:'Odłącz konto i usuń token', filter:'Filtruj…', paste:'Wklej link do utworu lub miksu…', loggedIn:'Konto połączone', publicMode:'Profil publiczny', missing:'Nie zainstalowano', working:'Trwa operacja…', updating:'Pobieranie i weryfikowanie yt-dlp…', updated:'yt-dlp jest gotowy. Wersja: ', cleared:'Pamięć podręczna została wyczyszczona.', loadingAudio:'Przygotowanie audio — pobieranie do pamięci podręcznej…', downloading:'Pobieranie audio: ', cancel:'Anuluj', cancelled:'Anulowano pobieranie.', noProfile:'Twoja biblioteka czeka', noProfileText:'Połącz konto lub wczytaj publiczny profil, aby zobaczyć polubione miksy i obserwowanych twórców.', noItems:'Na razie tu cicho', noItemsText:'Nie ma jeszcze pozycji na tej liście.', noHistory:'Odtwórz swój pierwszy miks', noHistoryText:'Odsłuchane utwory pojawią się tutaj. Zacznij od linku lub popularnych miksów.', noMatches:'Brak wyników filtra', noMatchesText:'Spróbuj krótszej nazwy lub usuń filtr.', failed:'Nie udało się wczytać listy', retry:'Spróbuj ponownie', codeReady:'Zaloguj się w przeglądarce i wklej wyświetlony kod poniżej.', uploaded:'MIKSY TWÓRCY', play:'Odtwórz', viewCreator:'Zobacz miksy', previous:'Poprzedni', next:'Następny', pause:'Pauza', seek:'Przewiń', volume:'Głośność', mute:'Wycisz / włącz dźwięk', close:'Zamknij', theme:'Zmień motyw', language:'Zmień język', error:{ NETWORK:'Brak połączenia z serwisem. Sprawdź internet i spróbuj ponownie.', INVALID_URL:'Wklej poprawny, publiczny adres HTTP lub HTTPS do pojedynczego utworu.', INVALID_PROFILE:'Podaj poprawną nazwę użytkownika Mixcloud lub adres profilu.', NOT_FOUND:'Nie znaleziono profilu lub utworu.', AUTH_EXPIRED:'Autoryzacja wygasła lub odmówiono dostępu. Połącz konto ponownie.', RATE_LIMIT:'Mixcloud ograniczył liczbę zapytań. Spróbuj ponownie za chwilę.', YTDLP_MISSING:'Zainstaluj yt-dlp w Ustawieniach, aby odtwarzać audio.', PLAYBACK_FAILED:'yt-dlp nie mógł przygotować audio. Zaktualizuj go i sprawdź dostępność linku. Serwis może wymagać logowania, dodatkowego dekodera lub ograniczać dostęp.', UPDATE_FAILED:'Nie udało się pobrać yt-dlp. Sprawdź połączenie z GitHub.', UPDATE_CHECKSUM:'Suma kontrolna aktualizacji jest nieprawidłowa. Plik nie został zainstalowany.', TIMEOUT:'Przekroczono czas oczekiwania. Spróbuj ponownie.', BUSY:'Poczekaj na zakończenie bieżącej operacji lub anuluj pobieranie.', OAUTH_CONFIG:'Podaj dane własnej aplikacji OAuth i rozpocznij logowanie ponownie.', ENCRYPTION_UNAVAILABLE:'Systemowy magazyn kluczy jest niedostępny. Na Linuxie odblokuj GNOME Keyring lub KWallet i uruchom aplikację ponownie. Token nie został zapisany.', CANCELLED:'Anulowano pobieranie.', MEDIA:'Nie można odtworzyć tego formatu audio. Spróbuj innego utworu.', INVALID_REQUEST:'Sprawdź wprowadzone dane.' } },
 en: { developerPanel:'Open Mixcloud developer dashboard ↗', brandTagline:'YOUR PERSONAL FREQUENCY', recordTagline:'FIND YOUR FREQUENCY', library:'Your library', home:'Home', favorites:'Favorites', following:'Following', history:'Recently played', settings:'Settings', checking:'Checking…', guest:'Your account', connect:'Connect Mixcloud', playLink:'Play link', urlHint:'Mixcloud, YouTube and other services supported by yt-dlp.', eyebrow:'YOUR RHYTHM. YOUR SPACE.', heroTitle:'Get lost in\ngreat sounds.', heroText:'Your favorite mixes and creators. All in one place,\nwithout opening another tab.', connectLibrary:'Connect your library', explore:'DISCOVER YOUR SOUND', popular:'Discover new sounds', refresh:'Refresh ↻', back:'← Following', loadMore:'Load more', nothingPlaying:'Time for a great mix', selectTrack:'Choose a show or paste a link', settingsHint:'Make MixDesk your own.', appearance:'Appearance', dark:'Dark', light:'Light', interfaceLanguage:'Interface language', engine:'Playback engine', update:'Install / update', updateHint:'Official yt-dlp release. File integrity verified with SHA-256.', cache:'Audio cache', cacheHint:'The current track remains available.', clear:'Clear', independent:'Independent app. Not a Mixcloud product.', yourMixcloud:'Your Mixcloud', accountHint:'Connect with OAuth or browse a public library.', publicProfile:'Public profile', loadProfile:'Load profile', publicHint:'Enter a username or profile URL. This does not sign you in.', oauthTitle:'Sign in with Mixcloud OAuth', oauthHint:'For your own OAuth application: enter the Client ID and Client Secret from the Mixcloud developer dashboard. Sign in through your browser, then copy the displayed code. The secret stays in memory for five minutes only.', browserLogin:'Open sign-in in browser', authCode:'Authorization code', login:'Sign in', tokenTitle:'Connect with an existing access token', tokenHint:'The system key store encrypts the token (Windows DPAPI, GNOME Keyring or KWallet).', logout:'Disconnect and remove token', filter:'Filter…', paste:'Paste a link to a track or mix…', loggedIn:'Account connected', publicMode:'Public profile', missing:'Not installed', working:'Working…', updating:'Downloading and verifying yt-dlp…', updated:'yt-dlp is ready. Version: ', cleared:'Audio cache cleared.', loadingAudio:'Preparing audio — downloading to the local cache…', downloading:'Downloading audio: ', cancel:'Cancel', cancelled:'Download cancelled.', noProfile:'Your library awaits', noProfileText:'Connect your account or load a public profile to see your favorite mixes and followed creators.', noItems:'A little quiet here', noItemsText:'There are no items in this list yet.', noHistory:'Play your first mix', noHistoryText:'Your listening history will appear here. Start with a link or a popular mix.', noMatches:'No matching items', noMatchesText:'Try a shorter name or clear the filter.', failed:'Could not load this list', retry:'Try again', codeReady:'Sign in through your browser and paste the displayed code below.', uploaded:'CREATOR’S MIXES', play:'Play', viewCreator:'View mixes', previous:'Previous', next:'Next', pause:'Pause', seek:'Seek', volume:'Volume', mute:'Mute / unmute', close:'Close', theme:'Change theme', language:'Change language', error:{ NETWORK:'Could not connect. Check your internet connection and try again.', INVALID_URL:'Paste a valid public HTTP or HTTPS link to a single track.', INVALID_PROFILE:'Enter a valid Mixcloud username or profile URL.', NOT_FOUND:'Profile or track not found.', AUTH_EXPIRED:'Authorization expired or access was denied. Reconnect your account.', RATE_LIMIT:'Mixcloud is rate limiting requests. Please try again later.', YTDLP_MISSING:'Install yt-dlp in Settings to play audio.', PLAYBACK_FAILED:'yt-dlp could not prepare audio. Update it and check the link. The service may require authentication, an additional decoder or restrict access.', UPDATE_FAILED:'Could not download yt-dlp. Check your GitHub connection.', UPDATE_CHECKSUM:'Update checksum mismatch. The file was not installed.', TIMEOUT:'The operation timed out. Please try again.', BUSY:'Wait for the current operation or cancel the download.', OAUTH_CONFIG:'Enter your own OAuth app credentials and start sign-in again.', ENCRYPTION_UNAVAILABLE:'The system key store is unavailable. On Linux, unlock GNOME Keyring or KWallet and restart the app. The token was not saved.', CANCELLED:'Download cancelled.', MEDIA:'This audio format cannot be played. Try another track.', INVALID_REQUEST:'Check the entered information.' } }
};
Object.assign(words.pl, { bookmarks:'Posłuchaj później', queue:'Kolejka', queueHint:'Dodawaj miksy przyciskiem pod okładką. Zmieniaj kolejność strzałkami.', queueAdd:'Dodaj do kolejki', saveLater:'Zapisz na później', removeSaved:'Usuń z zapisanych', clearQueue:'Wyczyść kolejkę', remove:'Usuń', moveUp:'W górę', moveDown:'W dół', queueEmpty:'Kolejka jest pusta.', search:'Szukaj w Mixcloud', shows:'Miksy', creators:'Twórcy', resume:'Kontynuuj', sleep:'Wyłącznik czasowy', stopPlayback:'Zatrzymaj odtwarzanie', off:'Wyłączony', endOfTrack:'Na końcu miksu', apply:'Zastosuj', sleepActive:'Zatrzymanie o ', prefetch:'Przygotuj następny miks', prefetchHint:'Opcjonalne pobieranie następnej pozycji kolejki podczas odsłuchu.', cacheLimit:'Limit cache (MiB)', diagnostics:'Diagnostyka', exportLog:'Eksportuj raport', exported:'Raport został zapisany.', resumed:'Wznowiono od ', noResults:'Brak wyników wyszukiwania.', added:'Dodano do kolejki.', saved:'Zapisano na później.', restart:'Od początku' });
Object.assign(words.en, { bookmarks:'Listen later', queue:'Queue', queueHint:'Add shows using the button below their artwork. Use arrows to change their order.', queueAdd:'Add to queue', saveLater:'Save for later', removeSaved:'Remove saved show', clearQueue:'Clear queue', remove:'Remove', moveUp:'Move up', moveDown:'Move down', queueEmpty:'The queue is empty.', search:'Search Mixcloud', shows:'Shows', creators:'Creators', resume:'Continue', sleep:'Sleep timer', stopPlayback:'Stop playback', off:'Off', endOfTrack:'At the end of the show', apply:'Apply', sleepActive:'Stopping at ', prefetch:'Prepare next show', prefetchHint:'Optionally download the next queued show while listening.', cacheLimit:'Cache limit (MiB)', diagnostics:'Diagnostics', exportLog:'Export report', exported:'Report saved.', resumed:'Resumed from ', noResults:'No search results.', added:'Added to queue.', saved:'Saved for later.', restart:'From the beginning' });
Object.assign(words.pl.error, { DISK_FULL:'Brak miejsca na dysku.', FILE_ACCESS:'Nie można zapisać lub odczytać pliku. Sprawdź uprawnienia.', INVALID_DATA:'Serwis lub plik ustawień zwrócił nieprawidłowe dane.', INTERNAL:'Wystąpił błąd aplikacji. Raport diagnostyczny jest dostępny w ustawieniach.', CACHE_LIMIT:'Przekroczono limit cache lub brakuje miejsca na dysku. Zwiększ limit w ustawieniach.', BLOCKED_ADDRESS:'Adres prowadzi do sieci lokalnej lub niedozwolonego celu.', OUTPUT_TOO_LARGE:'Odpowiedź silnika jest zbyt duża.' });
Object.assign(words.en.error, { DISK_FULL:'Not enough disk space.', FILE_ACCESS:'Cannot read or write the file. Check permissions.', INVALID_DATA:'The service or settings file returned invalid data.', INTERNAL:'An application error occurred. Export a diagnostic report in Settings.', CACHE_LIMIT:'Cache limit reached or disk space is low. Increase the limit in Settings.', BLOCKED_ADDRESS:'The address points to a local network or a blocked destination.', OUTPUT_TOO_LARGE:'The engine response is too large.' });
let settings = { language:'pl', theme:'dark' }, view = 'home', items = [], nextPage = null, creator = null, generation = 0, version = null, busy = false, playing = null, queue = [], queueIndex = -1;
let visibleCards=60;
let searchQuery = '', searchType = 'cloudcast', filterTimer, sleepTimer, sleepDeadline = null, sleepAtEnd = false, lastPositionSave = 0, playGeneration = 0;
const t = key => words[settings.language][key] || key;
const message = e => words[settings.language].error[e.message] || t('error').NETWORK;
const audio = $('audio');
const time = value => { const n = Math.max(0, Math.floor(Number(value) || 0)); return n >= 3600 ? `${Math.floor(n/3600)}:${String(Math.floor(n/60)%60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}` : `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`; };
function translate() {
 document.documentElement.lang = settings.language; document.body.dataset.theme = settings.theme;
 document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t(el.dataset.i); });
 $('hero').querySelector('h1').style.whiteSpace = 'pre-line'; $('hero').querySelector('p').style.whiteSpace = 'pre-line';
 $('language').textContent = settings.language.toUpperCase(); $('theme').textContent = settings.theme === 'dark' ? '☼' : '☾';
 $('theme-select').value = settings.theme; $('language-select').value = settings.language;
 $('url').placeholder = t('paste'); $('filter').placeholder = t('filter');
 for (const [id,key] of Object.entries({previous:'previous',next:'next',seek:'seek',volume:'volume',mute:'mute',theme:'theme',language:'language',filter:'filter'})) $(id).setAttribute('aria-label',t(key));
 document.querySelectorAll('.close').forEach(x => x.setAttribute('aria-label',t('close')));
 $('account-name').textContent = settings.profile?.name || t('guest');
 $('account-state').textContent = settings.profile ? t(settings.authenticated ? 'loggedIn' : 'publicMode') : t('connect');
 $('connect-button').textContent = settings.profile?.name || t('connect');
 $('connected-info').textContent = settings.profile ? `${settings.profile.name} · ${t(settings.authenticated ? 'loggedIn' : 'publicMode')}` : '';
 $('logout').hidden = !settings.profile; $('client-id').value = settings.clientId || '';
 $('engine-version').textContent = version || t('missing'); $('tool-version').textContent = version || t('missing');
 updateHeading(); renderItems(); updatePlayer();
 $('prefetch-enabled').checked = settings.prefetch === true;
 $('cache-limit').value = settings.cacheLimitMiB || 2048;
 $('search-type').setAttribute('aria-label', t('shows') + ' / ' + t('creators'));
 renderQueue(); renderResume(); renderSleep();
 if (typeof translateLibrary === 'function') translateLibrary();
}
function updateHeading() {
 $('breadcrumb').textContent = t(view); $('hero').hidden = view !== 'home';
 $('section-title').textContent = creator?.name || (view === 'search' ? `${t('search')}: ${searchQuery}` : t(view === 'home' ? 'popular' : view));
 $('section-eyebrow').textContent = t(creator ? 'uploaded' : view === 'home' ? 'explore' : 'library');
 $('creator-back').hidden = !creator; $('category').hidden = view !== 'home';
 document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('active', x.dataset.view === view));
}
function status(text, cancellable = false) {
 $('status').replaceChildren(); $('status').hidden = !text;
 if (cancellable) { const btn = document.createElement('button'); btn.className = 'subtle'; btn.textContent = t('cancel'); btn.onclick = () => { ++playGeneration; api('player:cancel').catch(e => status(message(e))); }; $('status').append(btn); }
 $('status').append(document.createTextNode(text));
}
function empty(title, description, action) {
 $('empty').hidden = false; $('empty-title').textContent = title; $('empty-text').textContent = description;
 $('empty-action').hidden = !action;
 if (action) { $('empty-action').textContent = t(action === 'connect' ? 'connect' : 'retry'); $('empty-action').onclick = action === 'connect' ? openAccount : () => load(); }
}
function cover(container, url) {
 if (!url || !/^https:\/\//.test(url)) return;
 const image = document.createElement('img'); image.src = url; image.alt = ''; image.loading = 'lazy'; image.referrerPolicy = 'no-referrer'; image.onerror = () => image.remove(); container.append(image);
}
function renderItems() {
 const grid = $('items'); grid.replaceChildren(); const fragment=document.createDocumentFragment(); $('empty').hidden = true;
 const filter = $('filter').value.trim().toLocaleLowerCase();
 const filtered = items.filter(x => `${x.name} ${x.creator} ${(x.tags || []).join(' ')}`.toLocaleLowerCase().includes(filter));
 filtered.slice(0,visibleCards).forEach(item => {
  const card = document.createElement('article'); card.className = 'card' + (item.kind === 'user' ? ' user' : '');
  const art = document.createElement('button'); art.className = 'card-cover'; art.textContent = item.kind === 'user' ? '◎' : '♫'; art.setAttribute('aria-label', `${t(item.kind === 'user' ? 'viewCreator' : 'play')}: ${item.name}`); cover(art, item.image);
  const playIcon = document.createElement('span'); playIcon.className = 'card-play'; playIcon.textContent = item.kind === 'user' ? '↗' : '▶'; art.append(playIcon);
  if (item.duration) { const dur = document.createElement('span'); dur.className = 'card-duration'; dur.textContent = time(item.duration); art.append(dur); }
  art.onclick = () => { if (item.kind === 'user') { creator = item; load().catch(e => status(message(e))); } else { const all = filtered.filter(x => x.kind !== 'user'), selected = all.indexOf(item), start = Math.max(0,selected-199); play(item.url, { list:all.slice(start,start+200), index:selected-start }); } };
  const title = document.createElement('h3'); title.textContent = item.name;
  const sub = document.createElement('p'); sub.textContent = item.creator || (item.username ? '@' + item.username : 'Mixcloud');
  const tags = document.createElement('div'); tags.className = 'tags'; tags.textContent = (item.tags || []).join(' · ');
  if (view === 'feed' && !(settings.listened || []).includes(item.url)) { const badge=document.createElement('span');badge.className='unheard';badge.textContent=t('unheard');sub.append(' · ',badge); }
  card.append(art,title,sub,tags); fragment.append(card);
  if (item.kind !== 'user') {
   const actions = document.createElement('div'); actions.className = 'card-actions';
   const add = actionButton('+', 'queueAdd', () => addToQueue(item));
   const saved = (settings.bookmarks || []).some(x => x.url === item.url);
   const bookmark = actionButton(saved ? '★' : '☆', saved ? 'removeSaved' : 'saveLater', () => toggleBookmark(item, saved));
   bookmark.setAttribute('aria-pressed', String(saved)); const playlist = actionButton('≡','addPlaylist',()=>openPlaylists(item));
   actions.append(add, bookmark, playlist); card.append(actions);
  }
 });
 grid.append(fragment);
 $('show-loaded').hidden=filtered.length<=visibleCards;
 $('load-more').hidden = !nextPage;
 if (!filtered.length) {
  if (!settings.profile && ['following','favorites','feed'].includes(view)) empty(t('noProfile'),t('noProfileText'),'connect');
  else if (filter) empty(t('noMatches'),t('noMatchesText'));
  else empty(t(view === 'history' ? 'noHistory' : 'noItems'),t(view === 'history' ? 'noHistoryText' : 'noItemsText'));
 }
}
async function load(more = false) {
 const gen = ++generation; updateHeading();
 if (!more) { items = []; nextPage = null; visibleCards=60; }
 if (['history','bookmarks'].includes(view)) {
  try { const state = await api('settings:get'); if (gen !== generation) return; settings = state; items = settings[view] || []; renderItems(); }
  catch (e) { if (gen === generation) empty(t('failed'),message(e),'retry'); }
  return;
 }
 if (!settings.profile && ['following','favorites','feed'].includes(view)) { renderItems(); return; }
 $('empty').hidden = true;
 if (!more) { $('items').replaceChildren(); for (let i=0;i<4;i++) { const el = document.createElement('div'); el.className = 'skeleton'; $('items').append(el); } }
 $('load-more').disabled = true;
 try {
  const data = view === 'feed' && !creator ? await api('library:feed',{offset:more ? nextPage : 0,refresh:!more}) : view === 'search' && !creator
   ? await api('library:search', { query: searchQuery, type: searchType, next: more ? nextPage : null })
   : await api('library:page', { category: $('category').value, section: creator ? 'cloudcasts' : view === 'home' ? 'popular' : view, creator: creator?.username || creator?.key?.split('/')[1], next: more ? nextPage : null });
  if (gen !== generation) return;
  const seen = new Set(items.map(x => x.key || x.url)); items.push(...data.items.filter(x => !seen.has(x.key || x.url))); nextPage = data.next; renderItems(); if (data.partial) status(t('partialFeed'));
 } catch (e) { if (gen !== generation) return; renderItems(); if (!items.length) empty(t('failed'),message(e),'retry'); else status(message(e)); }
 finally { if (gen === generation) $('load-more').disabled = false; }
}
function actionButton(label, key, action) {
 const button = document.createElement('button'); button.type = 'button'; button.className = 'subtle'; button.textContent = label;
 button.title = t(key); button.setAttribute('aria-label',t(key)); button.onclick = action; return button;
}
function persistQueue() { api('queue:save', queue).catch(e => status(message(e))); renderQueue(); updatePlayer(); schedulePrefetch(); }
function addToQueue(item) {
 if (busy) { status(t('error').BUSY,true); return; }
 if (queue.length >= 200) { status(t('error').INVALID_REQUEST); return; }
 if (!queue.some(x => x.url === item.url)) { queue.push(item); persistQueue(); }
 status(t('added'));
}
async function toggleBookmark(item, remove) {
 try { const state = await api('library:bookmark', { item, remove }); settings.bookmarks = state.bookmarks; if (view === 'bookmarks') items = state.bookmarks; renderItems(); }
 catch(e) { status(message(e)); }
}
function renderQueue() {
 const list = $('queue-items'); list.replaceChildren();
 $('queue-clear').disabled = busy || !queue.length;
 if (!queue.length) { const row = document.createElement('li'); row.textContent = t('queueEmpty'); list.append(row); return; }
 queue.forEach((item,index) => {
  const row = document.createElement('li'); row.className = 'queue-row';
  const title = document.createElement('span'); title.textContent = item.name || item.url; if (index === queueIndex) title.className = 'queue-current';
  const start = actionButton('▶','play',() => play(item.url,{list:queue.slice(),index}));
  const move = delta => {
   if (busy) return;
   const selected = queue[queueIndex]; [queue[index],queue[index+delta]] = [queue[index+delta],queue[index]];
   queueIndex = selected ? queue.indexOf(selected) : -1; persistQueue();
  };
  const up = actionButton('↑','moveUp',()=>move(-1)), down = actionButton('↓','moveDown',()=>move(1));
  const remove = actionButton('×','remove',()=>{
   if (busy) return; const selected = queue[queueIndex]; queue.splice(index,1); queueIndex = selected ? queue.indexOf(selected) : -1; persistQueue();
  });
  start.disabled = remove.disabled = busy; up.disabled = busy || index === 0; down.disabled = busy || index === queue.length-1;
  row.append(title,start,up,down,remove); list.append(row);
 });
}
function renderResume() {
 const item = settings.lastPlayed, seconds = item && settings.positions?.[item.url];
 $('resume-panel').hidden = !item || !seconds || item.url === playing?.url;
 $('resume-label').textContent = item ? `${item.name} · ${time(seconds)}` : '';
}
function schedulePrefetch() {
 const next = queueIndex >= 0 ? queue[queueIndex+1] : null;
 api('player:prefetch', settings.prefetch && !busy && next ? next.url : null).catch(e => {
  if (!['CANCELLED','BUSY'].includes(e.message)) $('settings-status').textContent = message(e);
 });
}
async function savePosition(ended = false) {
 if (!playing || busy || !Number.isFinite(audio.currentTime)) return;
 const url = playing.url, seconds = ended || audio.ended ? 0 : audio.currentTime;
 settings.positions ||= {}; settings.positions[url] = seconds;
 try { await api('player:position', {url,seconds,ended}); } catch(e) { if (e.message !== 'INVALID_REQUEST') status(message(e)); }
}
function renderSleep() {
 $('sleep-open').classList.toggle('active',!!sleepDeadline || sleepAtEnd);
 $('sleep-status').textContent = sleepAtEnd ? t('endOfTrack') : sleepDeadline ? t('sleepActive') + new Date(sleepDeadline).toLocaleTimeString(settings.language,{hour:'2-digit',minute:'2-digit'}) : t('off');
}
let sleepGeneration = 0;
function stopForSleep(ended = false) { ++sleepGeneration; if(busy){++playGeneration;api('player:cancel').catch(()=>{});} audio.pause(); if (!ended) savePosition(); clearInterval(sleepTimer); sleepDeadline = null; sleepAtEnd = false; renderSleep(); }
function setSleep(value) {
 clearInterval(sleepTimer); sleepDeadline = null; sleepAtEnd = value === 'end';
 if (['15','30','60'].includes(value)) {
  sleepDeadline = Date.now() + Number(value)*60000;
  sleepTimer = setInterval(()=>{ if (Date.now() >= sleepDeadline) stopForSleep(); },500);
 }
 renderSleep();
}
function mediaMetadata() {
 if (!('mediaSession' in navigator) || !playing) return;
 navigator.mediaSession.metadata = new MediaMetadata({ title:playing.title, artist:playing.creator, album:'MixDesk' });
 navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
}
function openAccount() { $('account-dialog').showModal(); }
function updatePlayer() {
 $('toggle-play').disabled = busy || !playing; $('toggle-play').textContent = audio.paused ? '▶' : 'Ⅱ'; $('toggle-play').setAttribute('aria-label', t(audio.paused ? 'play' : 'pause'));
 if (playing) { $('track-title').textContent = playing.title; $('track-creator').textContent = playing.creator; }
 $('previous').disabled = busy || queueIndex <= 0; $('next').disabled = busy || queueIndex < 0 || queueIndex >= queue.length-1;
 mediaMetadata();
}
async function play(url, selection) {
 if (busy) { status(t('error').BUSY, true); return; }
 if (!version) { status(t('error').YTDLP_MISSING); $('settings-dialog').showModal(); return; }
 await savePosition();
 if (busy) return;
 const previous = playing, previousSource = audio.src, previousTime = audio.currentTime, wasPaused = audio.paused, timerGeneration = sleepGeneration;
 let changedSource = false, prepared = null, activated = false;
 busy = true; audio.pause(); $('url-form').querySelector('button').disabled = true; updatePlayer(); renderQueue(); status(t('loadingAudio'),true);
 const requestGeneration = ++playGeneration;
 try {
  const result = await api('player:prepare', url);
  prepared = result;
  if (timerGeneration !== sleepGeneration || requestGeneration !== playGeneration) throw new Error('CANCELLED');
  const metadata = new Promise((resolve,reject)=>{
   const timer = setTimeout(()=>finish(new Error('TIMEOUT')),20000);
   const finish = error => { clearTimeout(timer); audio.removeEventListener('loadedmetadata',loaded); audio.removeEventListener('error',failed); error ? reject(error) : resolve(); };
   const loaded = () => finish(), failed = () => finish(new Error('MEDIA'));
   audio.addEventListener('loadedmetadata',loaded,{once:true}); audio.addEventListener('error',failed,{once:true});
  });
  changedSource = true; audio.src = result.source; audio.load(); await metadata;
  const position = selection?.restart ? 0 : selection?.position ?? result.position ?? 0;
  if (position > 0 && Number.isFinite(audio.duration) && position < audio.duration-3) audio.currentTime = position;
  if (timerGeneration !== sleepGeneration || requestGeneration !== playGeneration) throw new Error('CANCELLED');
  await audio.play();
  if (timerGeneration !== sleepGeneration || requestGeneration !== playGeneration) { audio.pause(); throw new Error('CANCELLED'); }
  status(t('working'));
  await api('player:activate',result.id);
  activated = true;
  playing = result;
  if (selection) { queue = selection.list || []; queueIndex = selection.index ?? -1; api('queue:save',queue).catch(e=>status(message(e))); }
  $('player-art').textContent = '♫'; cover($('player-art'), result.image);
  settings.listened=[result.url,...(settings.listened || []).filter(x=>x!==result.url)].slice(0,1000);
  settings.lastPlayed = { ...result, name:result.title }; renderResume(); if(view==='feed')renderItems();
  status(position > 0 ? t('resumed')+time(audio.currentTime) : '');
  if (view === 'history') await load();
 } catch (e) {
  if (prepared && !activated) await api('player:discard',prepared.id).catch(()=>{});
  if (changedSource) {
   audio.pause();
   if (previous && previousSource) { audio.src = previousSource; audio.addEventListener('loadedmetadata',()=>{ audio.currentTime = previousTime; if (!wasPaused && timerGeneration === sleepGeneration) audio.play().catch(()=>{}); },{once:true}); audio.load(); }
   else { audio.removeAttribute('src'); audio.load(); }
  }
  if (!changedSource && previous && !wasPaused && timerGeneration === sleepGeneration) audio.play().catch(()=>{});
  status(message(e));
 } finally { busy = false; $('url-form').querySelector('button').disabled = false; updatePlayer(); renderQueue(); schedulePrefetch(); }
}
async function preference(patch) { try { settings = await api('settings:set', patch); translate(); } catch (e) { status(message(e)); } }
async function formAction(form, fn, output = 'account-status') {
 const buttons = [...form.querySelectorAll('button')]; buttons.forEach(x => x.disabled = true); $(output).textContent = t('working');
 try { await fn(); } catch (e) { $(output).textContent = message(e); } finally { buttons.forEach(x => x.disabled = false); }
}
async function connected(value) { creator = null; settings = value; $('account-status').textContent = ''; $('account-dialog').close(); translate(); await load(); }
document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => { view = button.dataset.view; creator = null; $('filter').value = ''; load().catch(e => status(message(e))); });
['connect-button','hero-connect','account-nav'].forEach(id => $(id).onclick = openAccount);
$('settings-nav').onclick = async () => { $('settings-dialog').showModal(); refreshCache(); refreshOutputs(); try { const report = await api('diagnostics:get'); $('diagnostics-versions').textContent = `MixDesk ${report.versions.app} · Electron ${report.versions.electron} · yt-dlp ${report.versions.ytdlp || '—'}`; } catch(e) { $('settings-status').textContent = message(e); } };
document.querySelectorAll('dialog .close').forEach(button => button.onclick = () => button.closest('dialog').close());
$('language').onclick = () => preference({ language: settings.language === 'pl' ? 'en' : 'pl' });
$('theme').onclick = () => preference({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
$('language-select').onchange = e => preference({ language: e.target.value });
$('theme-select').onchange = e => preference({ theme: e.target.value });
$('category').onchange = () => { $('filter').value = ''; load(); };
$('filter').oninput = () => { visibleCards=60; clearTimeout(filterTimer); filterTimer = setTimeout(renderItems,120); };
$('show-loaded').onclick=()=>{visibleCards+=60;renderItems();};
$('refresh').onclick = () => load(); $('load-more').onclick = () => load(true); $('back').onclick = () => { creator = null; load(); };
$('url-form').onsubmit = e => { e.preventDefault(); play($('url').value.trim(),{list:[],index:-1}); };
$('search-form').onsubmit = e => { e.preventDefault(); searchQuery = $('search-query').value.trim(); if (!searchQuery) return; searchType = $('search-type').value; creator = null; view = 'search'; $('filter').value = ''; load().catch(e=>status(message(e))); };
$('queue-open').onclick = () => { renderQueue(); $('queue-dialog').showModal(); };
$('queue-clear').onclick = () => { if (busy) return; queue = []; queueIndex = -1; persistQueue(); };
$('resume-last').onclick = () => { if (settings.lastPlayed) play(settings.lastPlayed.url,{list:queue.slice(),index:queue.findIndex(x=>x.url===settings.lastPlayed.url)}); };
$('sleep-open').onclick = () => { renderSleep(); $('sleep-dialog').showModal(); };
$('sleep-form').onsubmit = e => { e.preventDefault(); setSleep($('sleep-mode').value); $('sleep-dialog').close(); };
$('prefetch-enabled').onchange = async e => { await preference({prefetch:e.target.checked}); schedulePrefetch(); };
$('cache-limit').onchange = e => { if (e.target.checkValidity()) preference({cacheLimitMiB:Number(e.target.value)}); };
$('diagnostics-export').onclick = async () => { try { if (await api('diagnostics:export')) $('settings-status').textContent = t('exported'); } catch(e) { $('settings-status').textContent = message(e); } };
$('profile-form').onsubmit = e => { e.preventDefault(); formAction(e.target, async () => connected(await api('profile:public', $('profile-name').value))); };
$('token-form').onsubmit = e => { e.preventDefault(); const token = $('access-token').value; $('access-token').value = ''; formAction(e.target, async () => connected(await api('auth:token', token))); };
$('developer-panel').onclick = async () => { try { await api('auth:developer-panel'); } catch(e) { $('account-status').textContent = message(e); } };
$('oauth-form').onsubmit = e => { e.preventDefault(); const secret = $('client-secret').value; $('client-secret').value = ''; formAction(e.target, async () => { await api('auth:start', { clientId: $('client-id').value.trim(), secret }); $('account-status').textContent = t('codeReady'); $('oauth-code').focus(); }); };
$('code-form').onsubmit = e => { e.preventDefault(); const code = $('oauth-code').value; $('oauth-code').value = ''; formAction(e.target, async () => connected(await api('auth:code', code))); };
$('logout').onclick = async () => { try { await connected(await api('auth:logout')); } catch (e) { $('account-status').textContent = message(e); } };
$('update-tool').onclick = async () => {
 $('update-tool').disabled = true; $('settings-status').textContent = t('updating');
 try { version = await api('tools:update'); translate(); $('settings-status').textContent = t('updated') + version; } catch(e) { $('settings-status').textContent = message(e); } finally { $('update-tool').disabled = false; }
};
$('clear-cache').onclick = async () => { try { await api('cache:clear'); $('settings-status').textContent = t('cleared'); refreshCache(); } catch(e) { $('settings-status').textContent = message(e); } };
$('toggle-play').onclick = () => { if (!playing) return; if (audio.paused) audio.play().catch(() => status(t('error').MEDIA)); else audio.pause(); };
$('previous').onclick = () => { if (!busy && queueIndex > 0) play(queue[queueIndex-1].url,{list:queue.slice(),index:queueIndex-1}); };
$('next').onclick = () => { if (!busy && queueIndex >= 0 && queueIndex < queue.length-1) play(queue[queueIndex+1].url,{list:queue.slice(),index:queueIndex+1}); };
audio.onended = async () => { await savePosition(true); if (sleepAtEnd) { stopForSleep(true); return; } if (!busy && queueIndex >= 0 && queueIndex < queue.length-1) play(queue[queueIndex+1].url,{list:queue.slice(),index:queueIndex+1}); };
audio.onplay = updatePlayer;
audio.onpause = () => { updatePlayer(); savePosition(); };
audio.onerror = () => status(t('error').MEDIA);
audio.ontimeupdate = audio.onloadedmetadata = () => { const duration = Number.isFinite(audio.duration) ? audio.duration : 0; $('elapsed').textContent = time(audio.currentTime); $('duration').textContent = time(duration); $('seek').max = duration || 100; $('seek').value = audio.currentTime; $('seek').disabled = !duration; if (Date.now()-lastPositionSave > 10000 && !audio.paused && !busy) { lastPositionSave = Date.now(); savePosition(); } };
$('seek').oninput = e => { if (Number.isFinite(audio.duration)) audio.currentTime = Number(e.target.value); };
$('volume').oninput = e => { audio.volume = Number(e.target.value); };
$('volume').onchange = () => preference({ volume: audio.volume });
$('mute').onclick = () => { audio.muted = !audio.muted; $('mute').textContent = audio.muted ? '⊘' : '♫'; };
document.addEventListener('keydown', e => { if (e.code === 'Space' && !['INPUT','TEXTAREA','SELECT','BUTTON','SUMMARY'].includes(e.target.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); $('toggle-play').click(); } });
window.mixdesk.onProgress(data => { if (data.type === 'download' && !data.background) status(t('downloading') + data.percent.toFixed(1) + '%', true); });
window.mixdesk.onMediaKey(action => { if (action === 'toggle') $('toggle-play').click(); else if (action === 'next') $('next').click(); else if (action === 'previous') $('previous').click(); });
if ('mediaSession' in navigator) {
 for (const [action,handler] of Object.entries({play:()=>{if(playing&&!busy)audio.play().catch(()=>status(t('error').MEDIA));},pause:()=>audio.pause(),previoustrack:()=>$('previous').click(),nexttrack:()=>$('next').click(),seekto:details=>{if(Number.isFinite(details.seekTime)&&Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(audio.duration,details.seekTime));}})) { try { navigator.mediaSession.setActionHandler(action,handler); } catch { /* unsupported system action */ } }
}
window.addEventListener('pagehide',()=>savePosition());
window.mixdesk.onFlush(()=>savePosition());
(async () => { settings = await api('settings:get'); queue = settings.queue || []; queueIndex = queue.findIndex(x=>x.url===settings.lastPlayed?.url); audio.volume = settings.volume ?? .8; $('volume').value = audio.volume; version = await api('tools:version'); translate(); restoreOutput(); await load(); })().catch(e => status(message(e)));
