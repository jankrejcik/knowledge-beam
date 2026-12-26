# Vyjmenovaná slova

Spusť v kořeni projektu `python start_server.py` a otevři
[Vyjmenovaná slova](http://127.0.0.1:8000/games/vyjmenovana-slova/).

## Pravidla

- Kolo spustíš kliknutím do plochy. Tlačítko **Začít znovu** ihned spustí nové kolo.
- V zásobníku je jedno písmeno pro každé z 10 slov. Přetáhni i, í, y nebo ý na kartu.
  Stačí překryv dílku a karty. Při překryvu dvou karet rozhoduje větší společná plocha.
- Písmeno a slovo můžeš také vybrat dvěma kliknutími nebo klávesami Tab a Enter.
- Esc nebo puštění mimo kartu zruší tah bez penalizace.
- Rozhoduje i délka samohlásky. Každé nedoplněné slovo se po dopadu počítá jako zmeškané.
- Po chybě zůstanou v zásobníku oba dílky. Po správné odpovědi nebo dopadu zmizí správný dílek.
- Po 10 slovech se objeví výsledek. V seznamu jsou vždy správné tvary, u chyb i zvolené písmeno.
- [Malá násobilka](http://127.0.0.1:8000/games/pocitani/) používá stejná pravidla s pěti příklady a vzestupně seřazenými výsledky.

## Data a pohyb

`words.json` obsahuje oblast Vyjmenovaná slova a skupiny B, F, L, M, P, S, V a Z.
Položka má například podobu `{"prompt":"b_t naživu","answer":"ý"}`.
Použij právě jedno podtržítko a krátký kontext pro rozlišení významu.
Hra vybírá ze všech skupin bez opakování položky během kola.

Společná pravidla a přetahování jsou v `shared/js/falling.js`.
Čas pádu určuje `fallMs`. Na nízké ploše se interval mezi slovy automaticky
prodlouží nad `minSpawnMs`. Cíl se přepočítává i pod nehybným ukazatelem.

## Ověření

Po úpravách spusť `node --check games/vyjmenovana-slova/game.js`.
Ověř přetažení myší a dotykem, chybné písmeno, puštění mimo cíl, dopad,
restart během tahu a součet všech tří počítadel na konci kola.
