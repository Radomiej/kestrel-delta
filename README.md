# Kestrel • Operacja Delta

[Publiczne demo](https://kestrel-delta-47.nekko-software.chatgpt.site)

Trzy misje na archipelagu. Zniszcz radary, uratuj pilotów i przełam osłonę czołgu dowodzenia. Na końcu każdego lotu wróć na lądowisko H. W trakcie misji baza naprawia kadłub.

## Sterowanie

- WASD, strzałki lub przeciągnięcie palcem sterują lotem. Działko wybiera najbliższy cel.
- Spacja lub przycisk rakiety uruchamia pocisk obszarowy.
- F lub AUTO włącza autopilota. Ruch przywraca sterowanie ręczne.
- Escape otwiera pauzę i wznawia lot.

Wyniki, części, wyciszenie i stan hangaru zapisują się w localStorage dla danego adresu. Przychód offline liczy się do dwóch godzin. Kasowanie danych witryny usuwa postęp.

## Uruchomienie lokalne

Gra działa bez kompilacji. W głównym katalogu repozytorium wykonaj poniższe polecenie i otwórz [lokalną stronę](http://127.0.0.1:8127/).

```sh
python3 -m http.server 8127 --bind 127.0.0.1 --directory dist
```

## Test w Chromium

Test wymaga Node.js i Playwright. W drugim terminalu uruchom poniższe polecenia. Zmienna CHROMIUM może wskazać zainstalowaną przeglądarkę zamiast pobierania jej przez Playwright.

```sh
npm install --prefix /tmp/kestrel-qa playwright
/tmp/kestrel-qa/node_modules/.bin/playwright install chromium
NODE_PATH=/tmp/kestrel-qa/node_modules node tests/campaign.cjs
```

Test otwiera świeży profil, sprawdza pauzę, porażkę, powtórkę, ukończenie trzech misji na autopilocie, zakupy i zachowanie postępu po przeładowaniu. Loty przyspiesza przez wywoływanie kroków symulacji.

## Materiały

Ilustracja startowa powstała w ImageGen, a efekty dźwiękowe w Sound. Gra rysuje mapę, maszyny i efekty na Canvas 2D. Tekstura carbon.png pochodzi z projektu Imperium Map Engine. Wzorem dla pasków stanu był interfejs Lugala.

## Rozwój i malowania

Każdy z trzech modułów ma pięć poziomów. Poziom całej maszyny rośnie od MK 01 do MK 13. Ulepszenie kosztuje 40 części razy bieżący poziom modułu. Rozbudowa działka, rakiet i pancerza zmienia sylwetkę w podglądzie oraz w locie. Pierwsze zwycięstwo w każdej misji bez włączenia AUTO daje 60 dodatkowych części. Gra przechowuje najlepszy czas takiego lotu.

Malowania Laguna, Polarny i As odblokowują się przy 3, 6 i 9 odznakach. Wynik misji liczy się tylko raz, według najlepszej oceny. W hangarze przycisk „Kolory” pozwala obejrzeć i zastosować malowanie. Żar pokazuje proces zakupu z przykładową ceną 8,99 zł. To lokalna symulacja bez płatności, żądań do sklepu ani wpływu na statystyki. Stan przeglądarki nie służy do weryfikacji prawdziwych transakcji.

## Test rozwoju

```sh
NODE_PATH=/tmp/kestrel-qa/node_modules node tests/progression.cjs
```

Skrypt steruje maszyną zdarzeniami klawiatury w przyspieszonej symulacji. Sprawdza nagrodę za lot bez autopilota, koszty, zablokowane malowania, anulowanie, zakup testowy, brak wpływu koloru na uzbrojenie i zachowanie danych po przeładowaniu.

## Pomiar płynności

```sh
NODE_PATH=/tmp/kestrel-qa/node_modules node tests/timing.cjs
```

Skrypt przechodzi Deltę na autopilocie w czasie rzeczywistym przy widoku 390 × 844. Podaje średnią liczbę wywołań requestAnimationFrame na sekundę, 95. percentyl odstępów, najdłuższy odstęp i liczbę przerw powyżej 50 ms. Pomiar obejmuje start i lądowanie. Nie mierzy odświeżania fizycznego wyświetlacza.
