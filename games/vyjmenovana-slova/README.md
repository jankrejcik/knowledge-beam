# Vyjmenovaná slova

Spusť v kořeni projektu `python start_server.py` a otevři
[Vyjmenovaná slova](http://127.0.0.1:8000/games/vyjmenovana-slova/).

## Pravidla

- Kolo spustíš kliknutím do plochy. Tlačítko **Začít znovu** ihned spustí nové kolo.
- Přetáhni i, í, y nebo ý na celou kartu. Zvýraznění označuje cíl bez ohledu na správnost.
- Písmeno a slovo můžeš také vybrat dvěma kliknutími nebo klávesami Tab a Enter.
- Esc nebo puštění mimo kartu zruší tah bez penalizace.
- Rozhoduje i délka samohlásky. Každé nedoplněné slovo se po dopadu počítá jako zmeškané.
- Po 20 slovech se objeví výsledek. V seznamu jsou vždy správné tvary, u chyb i zvolené písmeno.

## Data a pohyb

`words.json` obsahuje oblast Vyjmenovaná slova a skupiny B, F, L, M, P, S, V a Z.
Položka má například podobu `{"prompt":"b_t naživu","answer":"ý"}`.
Použij právě jedno podtržítko a krátký kontext pro rozlišení významu.
Hra vybírá ze všech skupin bez opakování položky během kola.

Čas pádu určuje `FALL_MS`. Na nízké ploše se interval mezi slovy automaticky
prodlouží nad `MIN_SPAWN_MS`. Cíl se přepočítává i pod nehybným ukazatelem.

## Ověření

Po úpravách spusť `node --check games/vyjmenovana-slova/game.js`.
Ověř přetažení myší a dotykem, chybné písmeno, puštění mimo cíl, dopad,
restart během tahu a součet všech tří počítadel na konci kola.
