# Vyjmenovaná slova

Prototyp vzdělávací hry, ve kterém dítě vybírá padající slova s tvrdým `y` nebo `ý`.

## Spuštění

Z kořene repozitáře spusťte lokální server:

```powershell
python start_server.py
```

Hra je dostupná na `http://localhost:8000/games/vyjmenovana-slova/`.

## Soubory

- `index.html` - struktura hry, herní plocha a pravý panel výsledků.
- `game.css` - vzhled, rozvržení a výsledkové barvy.
- `game.js` - seznam slov, herní smyčka, vyhodnocení a interakce.

Sdílené základní styly jsou v `../../shared/css/base.css`.

## Herní tok

1. Po načtení i po tlačítku **Začít znovu** je hra připravená, ale neběží.
2. Kliknutí do herní plochy pro nové kolo náhodně zamíchá slovník, spustí padání a vytvoří první slovo.
3. Klik na `y/ý` zvýší statistiku **Správně odhaleno**; klik na `i/í` zvýší statistiku **Chybně označeno**. V obou případech se slovo na dvě sekundy odhalí a zapíše do panelu výsledků.
4. Pokud slovo dopadne, okamžitě zmizí z herní plochy i aktivního kola. Dopad `y/ý` zvýší statistiku **Nezachyceno** a zapíše se do panelu výsledků; dopad `i/í` zvýší statistiku **Bezpečně dopadlo**.
5. V kole může vypadnout nejvýše 20 slov. Po vyřešení posledního se hra zastaví.
6. Tlačítko **Začít znovu** vymaže padající slova, skóre i panel výsledků; další kolo začíná opět kliknutím do plochy.

## Data slov

Slova jsou v [words.json](words.json). Datový soubor má dvouúrovňovou strukturu: první úroveň určuje vzdělávací oblast, druhá skupinu slov. Hra nyní načítá všechny skupiny z oblasti `Vyjmenovaná slova`; později je lze vybírat samostatně.

```json
{
	"Vyjmenovaná slova": {
		"B": [{ "prompt": "b_t naživu", "answer": "ý" }]
	}
}
```

- `prompt` obsahuje právě jedno `_`, které zastupuje doplňovanou samohlásku.
- `answer` je vždy přesně jedna z hodnot `i`, `í`, `y`, `ý`.
- Tvrdé Y i délka samohlásky se odvozují z `answer`; nepřidávejte samostatné boolean příznaky.
- Skupiny `B`, `F`, `L`, `M`, `P`, `S`, `V` a `Z` jsou již daty naplněné. Pro významově kolizní slova může `prompt` obsahovat krátký přirozený kontext o nejvýše třech slovech.

Tento model zajišťuje, že se správně doplní tvar slova, čárka nad mezerou, skórování i barva výsledku.

## Výsledkové stavy

| Situace | Herní plocha | Panel výsledků |
| --- | --- | --- |
| Klik na `y/ý` | světle zelená | zapíše se světle zeleně |
| Klik na `i/í` | světle červená | zapíše se světle červeně |
| Dopad `y/ý` | slovo zmizí | zapíše se tmavě červeně |
| Dopad `i/í` | slovo zmizí | nezapisuje se |

Stavové třídy slov začínají `falling-word--`; odpovídající třídy položek panelu vznikají nahrazením prefixu za `result-log__item--`.

## Pohyb a ukazatel

- `FALL_SPEED` nastavuje stejnou rychlost pádu pro všechna slova.
- `MAX_WORDS_PER_ROUND` omezuje počet slov vytvořených v jednom kole.
- `SPAWN_INTERVAL` nastavuje rozestup mezi vznikem dvou slov v milisekundách.
- `DEBUG_SPEEDUP` násobí rychlost pádu a ve stejném poměru zkracuje interval mezi slovy.
- `REVEAL_DURATION` nastavuje, jak dlouho po vyřešení zůstane vidět správný tvar slova.
- `SPAWN_OFFSET` určuje, o kolik je nové slovo nejdříve skryté nad horní hranou.
- Slovo se po kliknutí odhalí na dobu `REVEAL_DURATION`; po dopadu zmizí okamžitě.
- Poloha myši se ukládá při `pointermove` nad plochou. `updatePointerHover()` ji vyhodnocuje v každém animačním snímku, takže žluté zvýraznění i kurzor `crosshair` reagují i na slovo, které přijede pod nehybný kurzor.

## Rozvržení

Na širších displejích je panel výsledků napravo od čtvercové plochy. Pod šířkou `840 px` se přesune pod plochu.

## Ověření po změně

Pro rychlou syntaktickou kontrolu JavaScriptu spusťte z kořene repozitáře:

```powershell
node --check games/vyjmenovana-slova/game.js
```

Při úpravě herní logiky ručně ověřte alespoň toto:

1. Hra po načtení čeká na kliknutí do plochy.
2. Klik na `y/ý` zvýší **Správně odhaleno** a klik na `i/í` zvýší **Chybně označeno**.
3. Odhalené slovo zmizí přibližně po dvou sekundách.
4. Dopad `y/ý` zvýší **Nezachyceno**, dopad `i/í` zvýší **Bezpečně dopadlo** a reset vyčistí všechny čítače i panel výsledků.
5. Slovo příchozí pod nehybný kurzor se ihned zvýrazní žlutě a kurzor se změní na kříž.