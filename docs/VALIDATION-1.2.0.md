# Weryfikacja MixDesk 1.2.0 — 25 listopada 2026

## Zmiany

Wdrożono poprawki z audytu: rozdzielenie prób autoryzacji i generacji konta, zachowanie kolejki przy wznowieniu, anulowanie aktywacji z przywróceniem historii, kolejność ostatnio aktualizowanych pozycji, blokadę zbyt małego limitu cache, trwałe odzyskiwanie uszkodzonych ustawień oraz budowanie Store MSIX bez lokalnego certyfikatu. Duże listy renderują się partiami po 60 kart, a obsługa kolekcji jest wydzielona z głównego interfejsu.

Dodano wszystkie osiem funkcji: przywracanie sesji, playlisty lokalne, eksport/import, fragmenty z notatkami, panel cache, zasobnik i mini-odtwarzacz, wybór wyjścia audio oraz nowe publikacje obserwowanych. OAuth dostosowano do dokumentacji Mixcloud: loopback, PKCE S256, state, POST i nagłówek Bearer.

## Kontrole

- `npm test`: 37 testów jednostkowych, w tym callback HTTP na 127.0.0.1, błędny state, PKCE, zamknięcie listenera, odzyskiwanie ustawień, LRU pozycji, import i eksport bez danych logowania, anulowanie oraz agregacja publikacji.
- `npm run check`: kontrola składni wszystkich modułów aplikacji, skryptów i testów. Nie jest to pełny type checker.
- `npm run test:ui`: rzeczywisty Electron, nawigacja, języki PL/EN, motywy, ustawienia i izolacja.
- `npm run test:features`: istniejący zestaw z rzeczywistym dekodowaniem WAV, resume, kolejką, prefetch, timerem, historią, diagnostyką i zapisem przy zamykaniu.
- `npm run test:upgrade`: rzeczywiste WAV, zachowanie trzy-elementowej kolejki przy Kontynuuj i restarcie, zapis po błędnym profilu, edycja i kolejność playlist, odtwarzanie fragmentu, eksport/import, panel cache, enumeracja wyjść audio, zamknięcie do zasobnika, mini-odtwarzacz, nowe publikacje, anulowanie podczas aktywacji oraz błąd ENOSPC. Zestaw używa osobnych katalogów testowych.
- Duża lista: 2000 pozycji, początkowe 60 kart renderowane w około 2–3 ms w tym środowisku. Test sprawdza kolejną partię i znalezienie pozycji 1999 przez filtr. To pomiar pojedynczego środowiska, bez gwarancji wydajności na innych komputerach.
- Układ 940 × 690 oraz mini-odtwarzacz: bez poziomego przepełnienia; zrzuty w test-results.
- Publiczny Mixcloud na żywo: próbka trzech obserwowanych twórców NTSRadio, siedem rzeczywistych publikacji z datami.
- `node tests/packaged.cjs`: gotowa aplikacja odtwarza YouTube przez yt-dlp, pauzuje oraz wczytuje publiczny profil i obserwowanych.
- `npm audit`: zero zgłoszonych podatności.

## Ograniczenia

Nie wykonano logowania do prawdziwego konta OAuth, ponieważ wymaga danych osobistej aplikacji i zgody użytkownika w przeglądarce. Walidacja callbacku i PKCE jest testowana lokalnie. Implementacja opiera się na aktualnej dokumentacji https://www.mixcloud.com/developers/.

Wybór audio sprawdzono na dostępnym środowisku i przez enumerację urządzeń; nie zweryfikowano fizycznego przełączania między wieloma zestawami słuchawek i głośników. Nie wykonano instalacji na odrębnym czystym komputerze, publikacji w sklepie ani podpisania portable EXE certyfikatem wydawcy. Testowy MSIX wymaga zaufania do lokalnego certyfikatu.

Nowe publikacje mają jawny limit 150 twórców i pięciu miksów na twórcę; częściowe wyniki są oznaczane. Import ma limit 16 MiB i scala kolekcje zamiast kasowania bieżącej biblioteki. Dane konta nie są eksportowane. SQLite ani migracje bazy nie były potrzebne; starszy plik ustawień zachowuje kompatybilność.

## Finalne pakiety

- `npm run build` z `ELECTRON_BUILDER_COMPRESSION_LEVEL=5`: portable `dist/MixDesk.exe` (129092983 bajty). Poziom kompresji zmienia rozmiar i czas pakowania, nie funkcjonalność.
- `scripts/build-msix.ps1 -SkipElectronPack`: `dist/msix/MixDesk_1.2.0.0_x64_Store.msix` oraz `MixDesk_1.2.0.0_x64_TestSigned.msix`. MakeAppx zakończony powodzeniem, SignTool zweryfikował podpis testowy bez błędów.
- `node tests/portable.cjs --smoke`: uruchomiony finalny pojedynczy EXE, wersja 1.2.0, dołączony yt-dlp, nowe przyciski kolekcji, przełączenie mini-odtwarzacza i panel OAuth.
- Wszystkie 17 plików aplikacji z electron/ui w app.asar jest identycznych ze źródłami. Oba MSIX zawierają identyczny app.asar i manifest w wersji 1.2.0.0.
- Sumy SHA-256: `dist/SHA256SUMS.txt`, `dist/MixDesk.exe.sha256` i `dist/msix/SHA256SUMS.txt`.
- Końcowe `npm run check` i `git diff --check`: zaliczone. Ostrzeżenia Git dotyczą wyłącznie konwersji końców linii w istniejących plikach.

```text
8077ec8cd2f609b5266037dd259408ea11917e76c2916261e4303e301ec4dc7b  MixDesk.exe
38cb91f729e12b1574ad08aee83dbfed744c3d2277869be8a799f0068be68236  MixDesk_1.2.0.0_x64_Store.msix
c75007b74420af89b0c18ac00904c042f436a025f5bdfed97646816ebba60ff3  MixDesk_1.2.0.0_x64_TestSigned.msix
```
