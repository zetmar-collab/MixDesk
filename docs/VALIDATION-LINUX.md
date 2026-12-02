# Weryfikacja Linux — 2 grudnia 2026

## Wyniki

- 40/40 testów jednostkowych: biblioteka, OAuth i loopback, kontrola sieci, cache, odtwarzanie, aktualizacje Windows i Linux oraz wymaganie bezpiecznego magazynu kluczy.
- Kontrola składni JavaScript: zaliczona.
- `test:ui`: rzeczywisty Electron na Linuxie, nawigacja, motywy, PL/EN, walidacja danych i izolacja interfejsu.
- `test:features`: rzeczywiste odtwarzanie lokalnego WAV, wznawianie, wyszukiwanie, kolejka, zakładki, anulowanie, timer, diagnostyka i ponowne uruchomienie.
- `test:upgrade`: przywracanie kolejki, playlisty, fragmenty, eksport/import, cache, lista urządzeń audio, zasobnik, mini-odtwarzacz, agregowanie publikacji oraz anulowanie aktywacji.
- `test:linux`: uruchomienie aplikacji z katalogu `linux-unpacked`, a także z rozpakowanych AppImage i `.deb`; uruchomienie natywnego yt-dlp, zgodność z dołączonym SHA-256, prawa `0700` lokalnego silnika oraz izolacja interfejsu.
- `.deb`: sprawdzone metadane i wpis menu `pl.mixdesk.player.desktop` ze zgodnym `StartupWMClass`.

## Artefakty

- `dist/MixDesk-1.2.0-x86_64.AppImage`
- `dist/MixDesk-1.2.0-amd64.deb`
- `dist/SHA256SUMS-linux.txt`

Komponenty: Electron 44.11.3, electron-builder 26.18.0, yt-dlp Linux 2026.11.23. Binarium yt-dlp jest pobierane z oficjalnego wydania i weryfikowane podczas budowania oraz przed instalacją aktualizacji.

## Granice weryfikacji

Testy audio korzystały z lokalnych plików WAV i kontrolowanych odpowiedzi API; w ramach portowania nie wykonano testu pobierania i odsłuchu publicznego miksu przez internet ani logowania na rzeczywiste konto. Gotowe pakiety uruchomiono po rozpakowaniu, bez instalowania `.deb` w systemie i bez sprawdzania montowania AppImage przez FUSE. Integracje Wayland, inne dystrybucje i architektury ARM64 wymagają osobnej weryfikacji. Dotychczasowe środowisko Windows nie było ponownie testowane graficznie.
