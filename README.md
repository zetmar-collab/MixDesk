# MixDesk — odtwarzacz Mixcloud dla Windows i Linux
![Logo](https://github.com/zetmar-collab/MixDesk/blob/main/docs/ChatGPT%20Image%2015%20wrz%202026%2C%2004_26_12.png)

**[Pobierz z Microsoft Store](https://apps.microsoft.com/detail/9NL2G09SQMB4)** — instalacja jednym kliknięciem i automatyczne aktualizacje.

Gotowy program: **`dist/MixDesk.exe`**. To aplikacja Windows x64 z własną ikoną; nie wymaga instalowania Node.js, Pythona ani yt-dlp. Silnik yt-dlp jest dołączony do EXE i można aktualizować go w ustawieniach.

**[Pobierz MixDesk.exe dla Windows](https://github.com/zetmar-collab/MixDesk/releases/latest/download/MixDesk.exe)** · [Wydania i sumy kontrolne](https://github.com/zetmar-collab/MixDesk/releases)

## Linux x64

**[Pobierz instalator .deb](https://github.com/zetmar-collab/MixDesk/releases/download/v1.2.0-linux/MixDesk-1.2.0-amd64.deb)** · **[Pobierz AppImage](https://github.com/zetmar-collab/MixDesk/releases/download/v1.2.0-linux/MixDesk-1.2.0-x86_64.AppImage)** · [Wydanie Linux i sumy kontrolne](https://github.com/zetmar-collab/MixDesk/releases/tag/v1.2.0-linux)

Pakiety tworzy `npm run build:linux`: **`dist/MixDesk-1.2.0-x86_64.AppImage`** (wersja przenośna) i **`dist/MixDesk-1.2.0-amd64.deb`** (instalator dla Debian/Ubuntu/Linux Mint). Zawierają Electron oraz natywny yt-dlp; użytkownik nie potrzebuje Node.js ani Pythona.

```bash
chmod +x MixDesk-1.2.0-x86_64.AppImage
./MixDesk-1.2.0-x86_64.AppImage
# albo instalacja pakietu:
sudo apt install ./MixDesk-1.2.0-amd64.deb
```

Szczegóły wymagań, uruchamiania i budowania: [Linux](docs/LINUX.md).

## Microsoft Store i MSIX

Pakiety x64 o tożsamości `MarekZettel-zetmar.MixDesk` tworzy polecenie `npm run build:msix`. Wyniki są w `dist/msix/`:

- `MixDesk_1.2.0.0_x64_Store.msix` — bez podpisu, do przesłania w Partner Center dla produktu `9NL2G09SQMB4`.
- `MixDesk_1.2.0.0_x64_TestSigned.msix` — podpisany zainstalowanym lokalnie certyfikatem testowym, do testów na tym komputerze.
- `SHA256SUMS.txt` — sumy kontrolne obu plików.

Microsoft Store podpisuje przesłany pakiet MSIX podczas publikacji. Wersja bez podpisu zachowuje tożsamość sklepową i nie jest przeznaczona do lokalnej instalacji. Do testowania użyj wersji podpisanej, np. `Add-AppxPackage -Path .\dist\msix\MixDesk_1.2.0.0_x64_TestSigned.msix`. Na innym komputerze trzeba najpierw zaufać certyfikatowi publicznemu; prywatny klucz i plik PFX nie są dołączane. Wersja testowa ma tę samą zawartość i tożsamość co pakiet do sklepu, różni się jedynie podpisem. [Instrukcje budowania i wymagania](docs/MSIX.md).

## Pierwsze uruchomienie

1. Uruchom `MixDesk.exe` dwukrotnym kliknięciem.
2. Wklej adres pojedynczego utworu i wybierz **Odtwórz link**, albo wybierz miks na ekranie Start.
3. W **Połącz z Mixcloud** wpisz nazwę użytkownika lub URL profilu, aby przeglądać publiczne polubienia i obserwowanych. Kliknięcie twórcy pokazuje jego miksy.
4. Konto można uwierzytelnić przez OAuth zgodnie z opisem poniżej. Samo wczytanie publicznego profilu nie jest logowaniem.
5. Motyw i język PL/EN zmienisz w prawym górnym rogu lub w Ustawieniach.

Program ma własne okno i własny odtwarzacz. Nie osadza strony ani widgetu Mixcloud. Audio jest najpierw pobierane do pamięci podręcznej; interfejs pokazuje postęp oraz pozwala anulować operację. Odtwarzacz obsługuje pauzę, przewijanie, głośność, wyciszenie, poprzedni/następny utwór i automatyczne przejście przez bieżącą listę. Spacja przełącza odtwarzanie poza polami tekstowymi i oknami dialogowymi.

## Nowości w 1.2.0

- **Pełne przywracanie sesji**: Kontynuuj zachowuje kolejkę i indeks ostatniego miksu. Audio jest pobierane ponownie; aplikacja nie rozpoczyna odsłuchu samodzielnie.
- **Playlisty lokalne**: do 50 nazwanych list po 200 miksów, tworzenie, zmiana nazwy, dodawanie miksu lub kolejki, porządkowanie i odtwarzanie.
- **Eksport i import biblioteki**: JSON z playlistami, zakładkami, fragmentami, kolejką, pozycjami i podstawowymi preferencjami. Eksport nie zawiera profilu, tokenu, Client ID, sekretów ani identyfikatora urządzenia audio. Import scala kolekcje i preferencje wyglądu/głośności, zachowuje konto i istniejącą kolejkę. Nadmiar danych jest odrzucany zamiast cichej utraty kolekcji.
- **Fragmenty**: zapisz chwilę aktualnego miksu z notatką i wróć do niej jednym kliknięciem; do 1000 fragmentów.
- **Panel cache**: rzeczywiste zajęcie dysku, bieżące audio, budżet następnego miksu, wolne miejsce i minimalny dopuszczalny limit.
- **Zasobnik i mini-odtwarzacz**: opcjonalne zamykanie do zasobnika, menu sterowania i małe okno zawsze na wierzchu. Zakończ aplikację w ustawieniach lub menu zasobnika zamyka program i zapisuje postęp.
- **Urządzenie audio**: wybór dostępnego wyjścia dźwięku i zapamiętanie wyboru. Odłączenie urządzenia przywraca domyślne wyjście. Aplikacja nie prosi o mikrofon ani kamerę.
- **Nowe miksy**: wspólna lista publikacji obserwowanych twórców z lokalnym oznaczeniem nieodsłuchanych. Sprawdzane jest maksymalnie 150 twórców i po 5 ostatnich publikacji, z trzema równoległymi żądaniami. Częściowa lista jest oznaczana w interfejsie. Odświeżanie jest ręczne; brak zadań działających po zamknięciu programu.
- Poprawione anulowanie podczas aktywacji, zapis pozycji po nieudanym logowaniu, usuwanie najdawniej aktualizowanych pozycji, naprawa uszkodzonych ustawień i walidacja limitu cache. Duże listy renderują się partiami po 60 kart.

## Nowości w 1.1.0

- **Kontynuuj** przywraca ostatni miks i zapamiętaną pozycję. Pozycja jest zapisywana podczas odsłuchu, przy pauzie, zmianie utworu i zamykaniu okna. Plik audio po restarcie pobierany jest ponownie.
- **Kolejka** pozwala dodawać miksy przyciskiem `+` pod okładką, usuwać je i zmieniać kolejność strzałkami. Zachowuje do 200 pozycji po ponownym uruchomieniu.
- **Posłuchaj później** zapisuje do 200 lokalnych zakładek przyciskiem `☆`. Nie wymaga logowania i nie zmienia polubień na Mixcloud.
- **Szukaj w Mixcloud** wyszukuje miksy lub twórców w serwisie. Pole „Filtruj” nadal przeszukuje wyłącznie aktualnie wczytaną listę.
- **Wyłącznik czasowy** zatrzymuje odsłuch po 15, 30 lub 60 minutach albo na końcu bieżącego miksu. Nie wyłącza komputera. Timer nie jest odtwarzany po restarcie aplikacji.
- **Klawisze multimedialne** obsługują odtwarzanie/pauzę oraz poprzedni/następny miks. Integracja Media Session udostępnia systemowi tytuł i twórcę.
- **Przygotuj następny miks** w ustawieniach włącza opcjonalny prefetch jednej następnej pozycji kolejki. Domyślnie jest wyłączony. Limit cache obejmuje bieżące i przygotowywane audio; można ustawić 128–4096 MiB. Pojedynczy plik nadal ma limit 2 GiB. Zużycie jest monitorowane podczas transferu i sprawdzane przed udostępnieniem pliku.
- **Diagnostyka** pokazuje wersje komponentów i pozwala wyeksportować raport JSON. Raport zawiera kody ostatnich błędów, bez tokenów, URL-i, profilu, historii, stosów wyjątków i ścieżek użytkownika.

Nieudana lub anulowana zmiana miksu zachowuje dotychczasową kolejkę i przywraca poprzedni odsłuch. Drugie uruchomienie programu przenosi fokus do istniejącego okna. Nieprawidłowy plik ustawień jest zachowywany jako `settings.json.invalid-<id>` i zastępowany bezpiecznymi wartościami domyślnymi.

## Logowanie do Mixcloud

Mixcloud udostępnia logowanie OAuth w systemowej przeglądarce. Nie zapewnia tej aplikacji gotowego identyfikatora klienta. Aby zalogować się przez OAuth:

1. W sekcji OAuth kliknij **Otwórz panel deweloperski Mixcloud**, aby otworzyć [panel Mixcloud](https://www.mixcloud.com/developers/) w przeglądarce. Zarejestruj tam **własną** aplikację i odczytaj Client ID oraz Client Secret.
2. W MixDesk otwórz **Połącz z Mixcloud → Zaloguj się przez Mixcloud OAuth** i wpisz Client ID oraz Client Secret.
3. W panelu Mixcloud zarejestruj adres powrotu **`http://127.0.0.1/callback`**. MixDesk wybiera wolny port zgodnie z obsługą loopback opisaną w dokumentacji Mixcloud.
4. Wybierz logowanie w przeglądarce. Po zgodzie MixDesk odbierze kod automatycznie. Logowanie korzysta z PKCE S256 i kontroli `state`, a wymiana kodu odbywa się przez POST. Dane osobistego klienta pozostają w pamięci maksymalnie pięć minut.

Alternatywnie wklej istniejący access token. Token zostaje zaszyfrowany przez Electron safeStorage: Windows DPAPI lub systemowy magazyn kluczy GNOME Keyring/KWallet na Linuxie. Bez dostępnego magazynu kluczy Linux nie zapisze tokenu; nadal można przeglądać publiczne profile. Wylogowanie usuwa token, profil i lokalną historię. Dane OAuth nie są dołączone do programu ani zapisane w repozytorium.

**Dla publicznej dystrybucji z jednym wspólnym Client ID potrzebny będzie własny serwer wymiany kodów OAuth**, aby sekret wspólnego klienta nie trafiał do aplikacji desktopowej. Dostarczona wersja obsługuje osobistą konfigurację OAuth. Autoryzacji prawdziwego konta nie zweryfikowano bez danych użytkownika.

## Aktualizacja, pliki i ograniczenia

- **Ustawienia → Zainstaluj / aktualizuj** pobiera najnowsze oficjalne wydanie yt-dlp z GitHub i weryfikuje SHA-256 przed podmianą pliku.
- Linux: ustawienia w `$XDG_CONFIG_HOME/mixdesk/settings.json` (domyślnie `~/.config/mixdesk/settings.json`), silnik i audio w podkatalogu `tools/`.
- Ustawienia Windows: `%APPDATA%\mixdesk\settings.json`; narzędzie i audio: `%APPDATA%\mixdesk\tools\`. Są to dane aplikacji, nie folder obok przenośnego EXE.
- Bufor audio jest czyszczony przy uruchomieniu i po przejściu na nowy utwór. Ustawienia pozwalają wyczyścić go ręcznie, pozostawiając bieżące audio. Pojedynczy plik ma limit 2 GiB; przygotowanie trwa maksymalnie 20 minut.
- Obsługiwane są pojedyncze publiczne adresy HTTP(S) rozpoznawane przez yt-dlp. Listy odtwarzania nie są pobierane zbiorczo. Nie każdy serwis ani każdy format gwarantuje odtwarzanie.
- Token API Mixcloud służy do pobierania biblioteki. Nie jest przekazywany jako sesja przeglądarki do yt-dlp. Treści prywatne, płatne, ograniczone regionalnie, wymagające cookies lub DRM mogą być niedostępne. Dodatkowych runtime'ów JavaScript i FFmpeg nie dołączono.
- Żądania audio HTTP(S) przechodzą przez lokalny, uwierzytelniony proxy, który blokuje adresy prywatne i specjalne oraz przypina połączenie do zweryfikowanego publicznego IP. Dotyczy również przekierowań i fragmentów. Zewnętrzne downloadery i pluginy yt-dlp są wyłączone; formaty wymagające takich narzędzi mogą być niedostępne. Okładki ograniczono do domen CDN Mixcloud i YouTube.
- EXE ma własną ikonę i nie ma podpisu certyfikatem wydawcy.

## Budowanie ze źródeł

Wymagane do developmentu: Windows x64 lub Linux x64, Node.js i npm. Dla użytkownika gotowego EXE te zależności nie są wymagane.

```powershell
npm ci
npm start
npm test
npm run check
npm run test:ui
npm run test:features
npm run test:upgrade
npm run build
```

`npm run build` tworzy `dist/MixDesk.exe`; `npm run pack` tworzy rozpakowaną aplikację. `vendor/yt-dlp.exe` zawiera zweryfikowany oficjalny silnik. Własną ikonę można odtworzyć poleceniem `python scripts/icon.py` po zainstalowaniu Pillow. To narzędzie deweloperskie, nie zależność programu.

Test integracyjny na rzeczywistym Mixcloud: `node tests/live.cjs`. Pobiera publiczny miks, odtwarza go z wyciszeniem i sprawdza przewijanie; wymaga internetu. Testy jednostkowe nie wymagają sieci. Wyniki i zrzuty ekranu powstają w `test-results/`.

`npm run test:features` sprawdza nowe funkcje w rzeczywistym Electronie z lokalnymi plikami WAV i kontrolowanymi odpowiedziami serwisów. Nie wykonuje logowania do konta użytkownika. Projekt używa JavaScript; `npm run check` sprawdza składnię, nie jest pełnym sprawdzaniem typów. Środowisko budowania: Node.js 22.12+ lub nowszy obsługiwany LTS.

## Dokumentacja projektu

- [Architektura, moduły i plan testów](docs/ARCHITECTURE.md)
- [Rekomendacje automatyzacji Codex](docs/AUTOMATION-RECOMMENDATIONS.md)
- [Lista zmian](CHANGELOG.md)
- [Weryfikacja wersji 1.1.0 i ograniczenia testów](docs/VALIDATION-1.1.0.md)
- [Licencja](LICENSE)

Źródła integracji: [Mixcloud API i OAuth](https://www.mixcloud.com/developers/), [yt-dlp](https://github.com/yt-dlp/yt-dlp), [bezpieczeństwo Electron](https://www.electronjs.org/docs/latest/tutorial/security).
