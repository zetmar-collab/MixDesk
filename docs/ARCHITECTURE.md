# Architektura MixDesk

## Wymagania i zakres

Windows x64 i Linux x64 (AppImage / deb), własny interfejs PL/EN i motyw jasny/ciemny; OAuth Mixcloud, publiczny profil, polubienia, obserwowani i ich publikacje; pojedynczy URL obsługiwany przez yt-dlp; aktualizacja silnika i samodzielny EXE z ikoną. Listy korzystają z paginacji po 30 pozycji i filtra aktualnie wczytanych wyników. Brak osadzonej strony Mixcloud.

Electron wybrano ze względu na integrację procesów Node.js, multimediów Chromium i dostępny zestaw narzędzi Windows. Tauri wymagałby w tym środowisku instalacji kompilatora Rust i osobnej integracji procesów. Kosztem Electron jest większy pakiet i pamięć procesu Chromium; wydajności RAM nie mierzono.

## Diagram

```text
UI HTML / CSS / JavaScript (sandbox, CSP, własna domena mixdesk://app)
  → preload: jawna lista metod
    → IPC: walidacja nadawcy i parametrów
      ├─ Mixcloud REST API / OAuth → znormalizowane metadane
      ├─ Store → JSON + token chroniony DPAPI / GNOME Keyring / KWallet
      └─ Ytdlp → proces bez powłoki → lokalny plik audio
                    ↑ oficjalna aktualizacja + SHA-256
HTMLAudioElement ← mixdesk://audio/<losowy identyfikator>
                    ← odczyt pliku z obsługą HTTP Range
```

## Moduły

- `electron/platform.cjs`: wybór natywnego yt-dlp i wymaganie bezpiecznego magazynu kluczy; pakowanie Linux opisano w [LINUX.md](LINUX.md).
- `electron/main.cjs`: cykl życia okna, IPC, rejestracja protokołu, OAuth, historia.
- `electron/domain.cjs`: URL, profile, ograniczenie domeny API i normalizacja.
- `electron/mixcloud.cjs`: REST, paginacja, mapowanie błędów.
- `electron/store.cjs`: atomowy zapis ustawień i szyfrowanie.
- `electron/ytdlp.cjs`: aktualizacje, proces pobierania, timeout, anulowanie i czyszczenie.
- `electron/media.cjs`: częściowe odpowiedzi 206/416 dla przewijania.
- `electron/preload.cjs`: ograniczony most komunikacyjny.
- `electron/auth.cjs`: generacje operacji konta i wygaszanie osobistych danych OAuth.
- `electron/playback.cjs`: bieżący, przygotowywany i pobierany w tle miks, anulowanie i budżet cache.
- `electron/network.cjs`: lokalny uwierzytelniony proxy HTTP/CONNECT, klasyfikacja IP i przypinanie połączeń po DNS.
- `electron/diagnostics.cjs`: ograniczone logi kodów błędów i raport bez danych konta.
- `ui/`: własny interfejs, słownik PL/EN, odtwarzacz.
- `assets/`: autorska ikona; `vendor/`: oficjalny yt-dlp.
- `tests/`: jednostkowe, UI i integracyjne na żywo.

## Schemat przechowywania

Mały, pojedynczy JSON wystarcza dla preferencji i 50 wpisów historii; SQLite nie jest potrzebne przy tym zakresie. Proces główny jest jedynym piszącym. Zapis odbywa się przez plik tymczasowy i zmianę nazwy.

Od 1.1.0 zapisy są asynchroniczne i wykonywane kolejno. Każdy zapis ma osobny plik tymczasowy. Domyślne wartości i granice pól są weryfikowane przy odczycie i zapisie. Do ustawień doszły: `bookmarks` i `queue` (po 200 pozycji), `positions` (200 adresów), `lastPlayed`, `prefetch` (domyślnie false), `cacheLimitMiB` (domyślnie 2048). Wylogowanie usuwa profil, token, historię, pozycje i ostatni miks; lokalne zakładki i kolejka pozostają.

```text
settings = {
 language: "pl" | "en", theme: "light" | "dark", volume: 0..1,
 profile: { key, username, name, image, url, kind },
 clientId: string,
 token: base64(DPAPI(access_token)) | null,
 history: [{ name, creator, url, image, duration, kind }] // max 50
}
```

Sekret OAuth pozostaje w pamięci procesu, a jawny token nigdy nie trafia do renderera. `settings:get` zwraca tylko ustawienia publiczne i flagę `authenticated`.

## Kontrakty API

| IPC | Wejście | Wynik |
|---|---|---|
| settings:get / settings:set | brak / theme, language, volume | ustawienia publiczne |
| profile:public | username albo URL profilu | profil + ustawienia |
| auth:start / auth:code / auth:token | konfiguracja osobista / kod / token | start logowania / ustawienia |
| auth:logout | brak | wyczyszczone dane konta |
| library:page | section, creator?, category?, next? | items, next |
| player:prepare / player:cancel | URL / brak | metadane i lokalny source / brak |
| tools:version / tools:update | brak | wersja |
| cache:clear | brak | brak |

Wewnętrznie błędy są stabilnymi kodami tłumaczonymi przez UI. Parametry procesu są tablicą argumentów z `--` przed URL, bez `shell: true`; lokalna konfiguracja yt-dlp jest ignorowana. Linki paginacji muszą pozostać w `https://api.mixcloud.com`. Nawigacja okna, nowe okna i uprawnienia webowe są blokowane. Metadane są renderowane przez `textContent`; brak `innerHTML` dla danych sieciowych.

## Widoki i przepływy

Start → kategoria → miks → postęp pobierania → audio.

Konto → publiczny profil lub osobisty OAuth → polubienia / obserwowani → twórca → jego miksy.

Ustawienia → język / motyw / silnik / cache. Stan preferencji zachowuje się między uruchomieniami.

Mixcloud `/popular/` w testowanym API zwracał obiekt profilu zamiast listy. Ekran odkrywania korzysta z działających endpointów `/categories/{category}/cloudcasts/`; nie przedstawia ich jako globalnego rankingu popularności.

## Testy i publikacja

Testy jednostkowe: walidacja URL i domeny, usuwanie tokenów z paginacji, mapowanie błędów API, szyfrowanie i brak sekretów w ustawieniach publicznych, sumy SHA-256, zakresy audio.

Testy UI: uruchomienie rzeczywistego Electron, PL/EN, oba motywy, nawigacja, ustawienia, błędne profile, izolacja renderera.

Test na żywo: profil NTSRadio, listy, pobranie miksu, start odtwarzania i przewinięcie o 60 sekund, historia. OAuth wymaga własnych danych klienta i świadomego zalogowania użytkownika; nie jest symulowany jako udana autoryzacja.

Publikacja: `npm run build`, następnie test EXE. Pakiet jest unsigned; podpis wydawcy i wspólny backend OAuth stanowią odrębne kroki przed publiczną dystrybucją. Dołączony yt-dlp można zaktualizować z poziomu aplikacji.

## Kontrakty dodane w 1.1.0

`library:search` przyjmuje query, type (cloudcast/user) i next; paginacja musi zachować zapytanie i typ. `library:bookmark` dodaje lub usuwa lokalny miks. `queue:save` zachowuje kolejkę. `player:position` zapisuje pozycję tylko aktualnego miksu i jego generacji konta. `player:prefetch` przygotowuje jeden następny miks, a null anuluje tło.

`player:prepare` zwraca źródło tymczasowe i zapisaną pozycję; renderer sprawdza format i uruchamia audio, a następnie wywołuje `player:activate` z id. Poprzedni plik jest zachowywany do aktywacji. `player:discard` odrzuca nieobsługiwany lub anulowany plik. Testy korzystające bezpośrednio z IPC muszą wywołać aktywację, aby zapisać historię. Błędy pobierania nie zmieniają indeksu kolejki.

Zamknięcie okna wysyła `player:flush`; preload czeka na zapis pozycji i potwierdza gotowość. Limit oczekiwania wynosi trzy sekundy. Zakończenie procesu czeka na istniejące operacje dyskowe i zamknięcie śledzonego procesu pobierania. Awaryjne zakończenie procesu przez system może utracić ostatnie sekundy.

Narzędzia budowania używają poprawionego minimatch 11 tylko dla zależności wymagających wersji 7–10. Starsze API 3/5 pozostaje zgodne z klientami. Zgodność override jest sprawdzana przez rzeczywiste budowanie pakietu.

## Wersja 1.2.0

- Generacja prób autoryzacji jest oddzielna od generacji rzeczywistego konta. Błąd połączenia nie wyłącza zapisywania pozycji. Zmiana konta czyści cache nowych publikacji.
- `Playback.assertStaged` sprawdza identyfikator zamiaru przed aktywacją. Anulowanie podczas zapisu powoduje przywrócenie historii i ostatniego miksu. Stary plik pozostaje do następnego czyszczenia; interfejs kończy oferowanie anulowania przed zatwierdzeniem aktywacji.
- `positionUpdate` przesuwa aktualizowany adres na koniec limitowanej kolekcji. Usuwane są najdawniej aktualizowane wpisy.
- `library.cjs`: normalizacja playlist (50 × 200), fragmentów (1000), oznaczeń odsłuchu (1000), eksport i import bez danych konta. Import scala kolekcje z nowymi identyfikatorami i zachowuje istniejącą kolejkę; plik jest ograniczony do 16 MiB.
- `feed.cjs`: do 150 obserwowanych, po 5 publikacji, maksymalnie 3 równoległe zapytania, sortowanie i deduplikacja, paginacja lokalna po 30 wyników. Częściowe wyniki są jawnie oznaczane. Zmiana konta unieważnia trwające odpowiedzi.
- `ui/library.js`: edycja playlist, fragmenty, kopie biblioteki, panel cache, wybór wyjścia audio i integracja małego okna. Listy kart renderowane są partiami po 60 z użyciem DocumentFragment i content-visibility.
- Zasobnik ma jawne Zakończ; opcja closeToTray jest domyślnie wyłączona. Normalne zakończenie aplikacji wykonuje flush pozycji także przy wyjściu przez app.quit.
- Wybór audio używa enumerateDevices/setSinkId. Jedynym dodatkowym uprawnieniem jest speaker-selection dla własnego interfejsu; mikrofon i kamera nie są udostępniane.
- Osobisty OAuth używa serwera 127.0.0.1 z losowym portem, ścieżki /callback, losowego state i PKCE S256. Token jest wymieniany przez POST; autoryzacja API używa nagłówka Bearer. Listener zamyka się po użyciu, wylogowaniu, anulowaniu lub TTL.
- Nowe kanały: playlists:save/remove, chapters:save/remove, library:export/import/feed, cache:stats, window:mini/hide, app:quit. Pozostają objęte tą samą kontrolą nadawcy IPC.
