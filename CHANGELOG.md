## Unreleased — Linux

- Pakiety Linux x64 AppImage i Debian/Ubuntu `.deb`, z dołączonym natywnym yt-dlp weryfikowanym przez SHA-256 podczas budowania.
- Aktualizacje yt-dlp dobierane do systemu i architektury, z nadawaniem praw do uruchamiania.
- Ikony PNG okna i zasobnika oraz integracja z systemowym magazynem kluczy GNOME Keyring/KWallet; blokada zapisu tokenów przez fallback `basic_text`.
- Instrukcja budowania i uruchamiania w `docs/LINUX.md`.


## 1.2.0 — 2026-11-25

- Zachowanie kolejki i indeksu przy wznowieniu sesji.
- Playlisty lokalne, eksport/import biblioteki i fragmenty z notatkami.
- Panel cache, wybór wyjścia audio, zasobnik i mini-odtwarzacz.
- Nowe miksy obserwowanych twórców z oznaczeniem nieodsłuchanych.
- Poprawki generacji konta, anulowania aktywacji, limitu cache, LRU pozycji i odzyskiwania ustawień.
- OAuth z loopback, PKCE S256, state i wymianą POST; token API w nagłówku Bearer.
- Renderowanie dużych list partiami; osobny moduł kolekcji w interfejsie.
- Budowanie niepodpisanego Store MSIX bez wymogu certyfikatu; opcja -StoreOnly.

# Changelog

## Unreleased

- Budowanie pakietów MSIX dla Microsoft Store i lokalnych testów podpisanych zainstalowanym certyfikatem.

## 1.1.0 — 2026-11-13

- Electron 44.11.3, aktualizacja narzędzi budowania i zależności; pełny audyt npm bez zgłoszonych podatności.
- Unieważnianie opóźnionych operacji konta po wylogowaniu i rzeczywiste wygaszanie konfiguracji OAuth.
- Walidacja i odzyskiwanie ustawień, asynchroniczna kolejka atomowych zapisów oraz blokada drugiej instancji.
- Poprawiona kolejka, ochrona przed nieaktualną odpowiedzią historii i zachowanie odsłuchu po błędzie zmiany miksu.
- Wznawianie pozycji, trwała edytowalna kolejka, lokalne zakładki i wyszukiwanie Mixcloud.
- Wyłącznik czasowy, Media Session i klawisze multimedialne.
- Opcjonalny prefetch następnego miksu z limitem cache i anulowaniem.
- Proxy blokujące prywatne adresy docelowe, kontrola DNS i ograniczenie źródeł okładek.
- Bezpieczne logi i eksport diagnostyki; walidacja nowego yt-dlp przed podmianą.
- Testy regresji, integracja funkcji offline w Electronie i polecenie kontroli składni.

## 1.0.0 — 2026-09-14

- Własny interfejs Windows: polski i angielski, motyw jasny i ciemny.
- Profil Mixcloud, osobisty OAuth lub token, polubienia, obserwowani i miksy twórców.
- Odkrywanie według kategorii, paginacja, filtrowanie, historia.
- Odtwarzanie pojedynczego URL przez yt-dlp, lokalny cache, pauza, przewijanie i głośność.
- Dołączony yt-dlp i aktualizator weryfikujący SHA-256.
- Przenośny MixDesk.exe z autorską ikoną.
- Bezpośredni przycisk do panelu deweloperskiego Mixcloud przy konfiguracji OAuth, w PL/EN.
