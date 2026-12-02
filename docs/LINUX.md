# MixDesk na Linuxie

## Zakres

Wersja Linux zachowuje interfejs PL/EN, odtwarzacz, playlisty, import i eksport biblioteki, OAuth, mini-odtwarzacz i zasobnik. Pakiety są przeznaczone dla Linux x64 z glibc oraz środowiskiem graficznym X11 lub Wayland/XWayland, np. Linux Mint, Ubuntu lub Debian. Nie są przeznaczone dla Alpine/musl. Pakiety ARM64 nie są obecnie budowane przez skrypty npm.

## Uruchomienie

Przenośny AppImage:

```bash
chmod +x MixDesk-1.2.0-x86_64.AppImage
./MixDesk-1.2.0-x86_64.AppImage
```

Jeżeli system zgłasza brak FUSE, można rozpakować AppImage i uruchomić go bez montowania:

```bash
./MixDesk-1.2.0-x86_64.AppImage --appimage-extract
./squashfs-root/AppRun
```

Instalacja Debian/Ubuntu/Linux Mint (dodaje aplikację do menu i pobiera zależności systemowe):

```bash
sudo apt install ./MixDesk-1.2.0-amd64.deb
mixdesk
```

Nie uruchamiaj aplikacji przez sudo. Chromium potrzebuje działającego mechanizmu sandbox systemu; pakiet `.deb` jest preferowany, jeżeli polityka dystrybucji ogranicza uruchamianie AppImage.

Tokeny wymagają uruchomionego i odblokowanego GNOME Keyring lub KWallet w sesji użytkownika z D-Bus. Aplikacja odrzuca fallback `basic_text`, który nie zapewnia ochrony tokenu. Publiczne profile nie wymagają magazynu kluczy. Na niektórych pulpitach ikona zasobnika wymaga obsługi AppIndicator; pozostaw wtedy domyślne wyłączone zamykanie do zasobnika. Obsługa klawiszy multimedialnych i trybu zawsze na wierzchu zależy od pulpitu i kompozytora.

## Dane

Electron zapisuje dane w `$XDG_CONFIG_HOME/mixdesk/`, domyślnie `~/.config/mixdesk/`:

- `settings.json`: preferencje, lokalna biblioteka i zaszyfrowany token;
- `tools/yt-dlp`: natywny silnik odtwarzania;
- `tools/audio/`: tymczasowy cache audio;
- `diagnostics.json`: ograniczony dziennik kodów błędów.

Przenoszenie biblioteki z Windows: wyeksportuj JSON w ustawieniach i zaimportuj go na Linuxie. Tokeny konta nie są przenoszone; połącz konto ponownie.

## Architektura i budowanie

```text
Interfejs HTML/CSS/JS → izolowany preload/IPC → Electron main
                                             ├─ biblioteka/settings.json
                                             ├─ safeStorage → GNOME Keyring/KWallet
                                             └─ yt-dlp Linux → kontrolowany proxy → audio cache
```

Nie zmieniono formatu biblioteki ani kontraktów IPC. `electron/platform.cjs` wybiera nazwę pliku oraz oficjalny wariant silnika. `scripts/prepare-linux.cjs` jest hookiem `beforePack`: pobiera oficjalne wydanie i sumy SHA-256, weryfikuje plik, nadaje uprawnienia, uruchamia `--version` i generuje informacje o licencji i sumach dołączane do pakietu. Windows nadal używa `vendor/yt-dlp.exe`.

Buduj na Linux x64, z Node.js 22.12+ (lub nowszym obsługiwanym LTS), npm i dostępem do rejestru npm oraz GitHub:

```bash
npm ci
npm test
npm run check
npm run build:linux
```

Wyniki są w `dist/`: AppImage, `.deb` oraz `linux-unpacked/`. Budowanie wymaga internetu również do pobrania narzędzi electron-builder. `npm run pack:linux` tworzy tylko katalog aplikacji, bez instalatorów. `npm run prepare:linux` przygotowuje sam silnik do uruchomienia deweloperskiego przez `npm start`.

`npm run build` i `npm run build:win` zachowują budowanie Windows. Nie zmieniaj wersji zależności osobno dla każdego systemu; `npm ci` instaluje wariant Electrona odpowiedni dla bieżącego systemu.

## Weryfikacja

Gotowy katalog aplikacji sprawdza `npm run test:linux`. Można wskazać inny plik wykonywalny, np. po rozpakowaniu AppImage: `npm run test:linux -- /pełna/ścieżka/squashfs-root/mixdesk`. Test uruchamia dołączony silnik yt-dlp, porównuje jego SHA-256 z manifestem pakietu oraz sprawdza uprawnienia i izolację okna.

Testy jednostkowe obejmują wybór binariów, aktualizację natywnego silnika z SHA-256 i prawami wykonywania oraz odmowę zapisu tokenu przy braku bezpiecznego magazynu. Istniejące testy obejmują bibliotekę, odtwarzanie, OAuth i sieć. Testy interfejsu uruchamia się w sesji graficznej: `npm run test:ui`, `npm run test:features`, `npm run test:upgrade`. Rzeczywisty odsłuch z Mixcloud wymaga internetu: `npm run test:live`. Testów OAuth na koncie użytkownika nie wykonuje się automatycznie.

Źródła: [konfiguracja Linux electron-builder 26](https://www.electron.build/v26/docs/linux/), [magazyn kluczy Electron](https://www.electronjs.org/docs/latest/api/safe-storage/), [oficjalne binaria yt-dlp](https://github.com/yt-dlp/yt-dlp#release-files).
