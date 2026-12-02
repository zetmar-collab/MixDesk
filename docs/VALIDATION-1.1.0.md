# Weryfikacja MixDesk 1.1.0 — 13 listopada 2026

## Zakres i potwierdzone wyniki

- `npm run check`: kontrola składni wszystkich plików JavaScript w electron, ui, scripts i tests.
- `npm test`: 28 testów zakończonych powodzeniem. Zakres obejmuje generacje konta, wygaszenie OAuth, walidację ustawień, kolejkę zapisów, API i wyszukiwanie, DNS/IP i rzeczywiste odrzucenie prywatnych celów HTTP/CONNECT przez proxy, audio Range, prefetch, anulowanie, zachowanie bieżącego pliku, cache, aktualizację i diagnostykę.
- `npm run test:ui`: rzeczywisty Electron 44.11.3, nawigacja, PL/EN, motywy, ustawienia i izolacja renderera.
- `npm run test:features`: rzeczywiste dekodowanie WAV i wznowienie od 20. sekundy, wyszukiwanie, lokalne zakładki, kolejka, kontrola drugiej instancji, kliknięcie podczas pobierania, zachowanie źródła i indeksu po błędzie, edycja kolejki, prefetch, obsługa komunikatów klawiszy multimedialnych, nieaktualna historia, wylogowanie przed zakończeniem logowania, oba rodzaje timera, eksport bez sekretów, restart i zapis pozycji przy normalnym zamknięciu okna.
- `npm run test:live`: rzeczywisty publiczny profil NTSRadio, 30 obserwowanych i 30 audycji, pobranie „DJ Spanish Fly - 10th November 2026”, odtwarzanie (3614,985 s), przewinięcie o 60 sekund i historia. Test objął aktualizację yt-dlp z weryfikacją SHA-256 i lokalnym uruchomieniem kandydata przed instalacją.
- Wyszukiwanie Mixcloud na żywo: zapytanie jazz zwróciło 30 miksów i paginację.
- Pełny `npm audit`: 0 zgłoszonych podatności, także z zależnościami deweloperskimi.
- `git diff --check`: bez błędów białych znaków.

## Ograniczenia

- Testy autoryzacji używają kontrolowanych odpowiedzi. Rzeczywisty przepływ OAuth wymaga osobistych danych aplikacji i działania użytkownika; nie zalogowano użytkownika ani nie zmieniono danych jego konta.
- Obsługę przycisków multimedialnych sprawdzono przez zdarzenia integracyjne; nie wykonano testu fizycznej klawiatury ani wszystkich wersji panelu multimediów Windows.
- Nie sprawdzono instalacji na oddzielnym czystym komputerze ani publikacji w Microsoft Store.
- Limit cache jest kontrolowany przez yt-dlp, okresowe monitorowanie i sprawdzenie pliku po transferze. Bardzo szybki transfer może chwilowo przekroczyć budżet pomiędzy próbkami; przekroczony plik nie zostaje udostępniony odtwarzaczowi.
- Nagłe zakończenie procesu przez system może utracić ostatnie sekundy odsłuchu; normalne zamknięcie okna czeka na zapis.
- Format wymagający FFmpeg, zewnętrznego downloadera, cookies lub DRM może pozostać niedostępny. Nie dodano takich zależności.

## Pakiety

- `node tests/packaged.cjs`: zaliczone uruchomienie gotowej aplikacji, dołączony yt-dlp, rzeczywiste odtwarzanie YouTube, pauza, publiczny profil i obserwowani.
- `scripts/build-msix.ps1 -SkipElectronPack`: utworzono `MixDesk_1.1.0.0_x64_Store.msix` i `MixDesk_1.1.0.0_x64_TestSigned.msix`. MakeAppx oraz SignTool zakończone powodzeniem; podpis testowy zweryfikowany. Pakiet Store pozostaje bez podpisu do przesłania w Partner Center. Nie instalowano nowego MSIX w systemie użytkownika i niczego nie wysyłano do sklepu.
- Układ okna 940×690: bez poziomego przepełnienia; menu boczne przewijane przy małej wysokości.
- Suma SHA-256 obu MSIX: `dist/msix/SHA256SUMS.txt`.
- `node tests/portable.cjs --smoke`: zaliczone uruchomienie finalnego pojedynczego EXE, wersja aplikacji 1.1.0, Electron 44.11.3, dołączony silnik, wyszukiwarka, kolejka i panel OAuth.
- Wszystkie pliki JavaScript, HTML i CSS z katalogów electron/ui w gotowym app.asar są identyczne z bieżącymi źródłami. Suma portable EXE: `dist/SHA256SUMS.txt`.
