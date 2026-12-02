MixDesk 1.2.0 na Linux x64: niezależny odtwarzacz Mixcloud z własnym interfejsem PL/EN.

## Pobieranie

- **MixDesk-1.2.0-amd64.deb** — instalator dla Linux Mint, Ubuntu i Debian; po instalacji aplikacja jest dostępna w menu.
- **MixDesk-1.2.0-x86_64.AppImage** — wersja przenośna. Nadaj prawo uruchamiania: `chmod +x MixDesk-1.2.0-x86_64.AppImage`.
- **SHA256SUMS-linux.txt** — sumy kontrolne pakietów.

Pakiety zawierają Electron i natywny yt-dlp. Nie wymagają instalowania Node.js ani Pythona.

## Funkcje

Odtwarzanie i przewijanie, kolejka, playlisty lokalne, zakładki, fragmenty z notatkami, import/eksport biblioteki, wznawianie sesji, wyłącznik czasowy, mini-odtwarzacz, zasobnik i wybór wyjścia audio. Publiczne profile Mixcloud działają bez logowania. OAuth korzysta z osobistej konfiguracji aplikacji Mixcloud.

Tokeny są chronione przez GNOME Keyring lub KWallet. Bez dostępnego i odblokowanego magazynu kluczy aplikacja nie zapisuje tokenu.

## Weryfikacja

Lokalnie zaliczono 40 testów jednostkowych, testy interfejsu i funkcji w Electronie oraz uruchamianie aplikacji rozpakowanej z obu formatów.

Nie przeprowadzono logowania na rzeczywiste konto ani odsłuchu publicznego miksu przez internet w ramach portowania. Obsługa zasobnika, klawiszy multimedialnych i trybu zawsze na wierzchu zależy od pulpitu. Szczegóły: [instrukcja Linux](https://github.com/zetmar-collab/MixDesk/blob/main/docs/LINUX.md).

Pełne źródła są dostępne w repozytorium i archiwach źródłowych wydania. Kod MixDesk ma licencję MIT; pakiety zawierają informacje o licencjach yt-dlp, Electrona i Chromium. Dotychczasowy instalator Windows pozostaje dostępny w wydaniu v1.0.0.
