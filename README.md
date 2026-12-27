# Angličtina 2.0

## Spuštění a nasazení

Z kořene projektu spusť `python start_server.py` a otevři [Angličtinu](http://127.0.0.1:8000/). Pro jiný port použij například `python start_server.py --port 8138`. Stejná adresa a port zachovají přístup k místním výsledkům.

- Testy spustíš příkazem `node --test`.
- Ve složce `public/` jsou všechny soubory aplikace. Nevyžadují sestavení.
- Betu nasadíš příkazem `wrangler deploy --name english-beta --assets ./public --compatibility-date 2026-01-01`.

## Hlas čtení

V nastavení otevři „Hlas čtení“. Po výběru hlasu nebo zavření nabídky bez změny uslyšíš jednou „English is cool“. Ukázka funguje i s vypnutým automatickým čtením. Volba „Automaticky“ upřednostní britskou angličtinu, potom první dostupný anglický hlas. Každý hráč má vlastní volbu.

## Co zažije hráč

Při tažení prstem nebo myší se odpověď odkryje hned. První sekundu tlačítko ukazuje „Zkontroluj odpověď“ a pohyb se nepočítá. Jakmile se objeví šipky, můžeš táhnout ze současné polohy nebo se tlačítka dotknout znovu. Prodleva platí jen jednou na kartu. Klávesnice a režim se dvěma tlačítky zůstávají bez prodlevy.

Hráč se hodnotí sám. Doprava znamená „věděl jsem“, nahoru „nevěděl jsem“. Stejně fungují šipky po odkrytí odpovědi. V nastavení může místo gesta zvolit dvě tlačítka. Stisk ukáže odpověď, po uvolnění se nabídnou obě známky. Samotné odkrytí, přehrání nebo zrušení gesta historii nemění.

| Situace | Chování |
|---|---|
| Nová karta | Má základní váhu 1. |
| Chyba v běžném režimu | Stejná karta včetně směru se vrátí po čtyřech dalších kartách, i přes konec balíčku. |
| Chyba v „Náhodně · vše“ | Každá šestice obsahuje po jedné kartě z každého tématu. Chyba z šestice 1 se vrátí v šestici 3. Mezitím přijde jedna jiná karta téhož tématu. |
| Chyba při opravném pokusu | Započítá se do historie. Další okamžitý opravný pokus nevytvoří, aby hráč postupoval i při sérii chyb. |
| Další průchod | Slabší karty mají vyšší šanci přijít dříve. Každá karta přijde v základním průchodu jednou, opravné pokusy jsou navíc. |
| Změna tématu, směru nebo obnovení stránky | Zahodí rozpracované pořadí a čekající opravy. Nové pořadí vychází z uložené historie. |

Slovíčka mají samostatnou historii pro každý směr i pro různé cíle ve stejné frázi. „Všechna slovíčka“ a „Náhodně“ sdílejí výsledky s jednotlivými tématy. Ve střídavém režimu dostane každá položka před losováním jeden směr, ve skupinách po pěti se přidělují tři překlady do AJ a dva do ČJ. Po seřazení a opravách může být poměr v krátké sérii jiný. Gramatika a nepravidelná slovesa směr nemají.

### Kontrola dvou tlačítek na dotykovém displeji

V režimu „Dvě tlačítka“ krátce klepni na „Ukázat odpověď“ ve čtvrtině šířky a při dalším pokusu ve třech čtvrtinách. Střed leží v mezeře mezi volbami a sám chybu neodhalí. Pokaždé musí zůstat stejná otázka s řešením a oběma volbami. Počet hodnocení se musí zvýšit přesně o jedno až po druhém klepnutí. Zkus i volbu na opačné straně.

Mobilní prohlížeč může po `pointerup` nad původním tlačítkem poslat `click` už na novou volbu. Pro hodnocení dotykem či myší proto vyžadujeme `pointerdown` na stejné volbě. Ověř také ovládání klávesami Enter a mezerník.

## Řady správných odpovědí

„Věděl jsem“ prodlouží celkovou řadu a řadu aktuálního tématu. „Nevěděl jsem“ přeruší obě tyto řady, ostatní témata zůstanou beze změny. Platí to i pro opravy a smíšený režim. Upozornění na celkovou řadu se ukáže při 3, 10, 15, 20, 30, 50 a následně po každých 50 úspěších.

Klíč `knowledge-beam.english.v2:<profil>:streaks` uchovává aktuální délku a rekord celkově i za každé téma. Při změně tématu nebo návratu do aplikace řada pokračuje. Z dřívějších souhrnů chybí pořadí odpovědí, takže se rekordy počítají až od přidání této funkce.

## Výběr tréninku

- Ve 3. osobě se střídá 145 sloves včetně have/has. Běžné losování přeskočí slovesa z šesti posledních tahů, pokud má jinou možnost. Časté vzory dostanou místo průběžně i při malé váze. Plánované opravy mají přednost.
- Doporučení v nastavení upřednostní dosud nezkoušené téma, pak téma bez data nebo s pauzou aspoň týden a pak nejvyšší chybovost. Při nulové chybovosti rozhoduje nejstarší trénink.
- Detail tématu řadí karty podle počtu chyb v uchované historii. Při shodě rozhoduje vyšší podíl chyb. Cílené kolo vybírá z prvních deseti položek v původním směru. Mezi stejnými otázkami jsou tři další tahy. Každý čtvrtý tah doplňuje jiná karta tématu. Po dvanácti hodnoceních pokračuje běžný režim.
- U sloves get, learn a shine se po odkrytí ukáže poznámka k variantám. Podklady uvádí [Cambridge Grammar](https://dictionary.cambridge.org/grammar/british-grammar/british-english) a [heslo shine](https://dictionary.cambridge.org/dictionary/english/shine).

## Jak ladit výběr

Váha ovlivňuje pořadí uvnitř balíčku. Počty jednotlivých témat v náhodném režimu zůstávají vyrovnané. Hra zatím neplánuje opakování podle kalendáře.

V `review.js` funkce `weight` čte nejvýše sedm odpovědí od nejnovější. Správná přičte 1, chyba odečte 1. Příspěvek každé starší odpovědi se násobí další mocninou 0,6. Váha je `2 ** (-skóre)`.

| Historie od nejstarší | Skóre | Váha |
|---|---:|---:|
| žádná | 0 | 1 |
| ✓ | 1 | 0,50 |
| ✗ | −1 | 2 |
| ✓ ✗ | −0,4 | 1,32 |
| ✗ ✓ | 0,4 | 0,76 |
| 7× ✓ | 2,43 | 0,19 |
| 7× ✗ | −2,43 | 5,39 |

V `lesson.js` funkce `rounds` každé kartě vylosuje klíč `-ln(1-U) / váha`, kde U je rovnoměrné náhodné číslo z [0, 1). Nejmenší klíč vyhrává. Ze dvou karet s vahami 2 a 0,5 přijde první před druhou v 80 % losování. Přednost mají naplánované opravy. Při běžném výběru se přeskočí nedávno zobrazená ID, pokud zbývá jiná možnost. Pořadí se přepočítá až při sestavení dalšího balíčku daného tématu.

| Co chceme změnit | Kde a jak | Co sledovat |
|---|---|---|
| Rychlejší návrat po chybě | V `practice` sniž `retryGap` ze 4, u náhodného režimu z 1. Jednotkou je tah daného balíčku. | Úspěch při opravě a při příštím běžném výskytu téže karty. Příliš krátká mezera může měřit jen krátkodobou paměť. |
| Větší vliv poslední odpovědi oproti starším | Ve `weight` sniž 0,6. | Jak rychle se po sérii chyb karta vrací k běžné prioritě. |
| Větší rozdíl mezi slabými a silnými | Ve `weight` zvyš základ mocniny 2. Hodnota 1 vypne vážení. | Podíl nových karet v prvních 20 tazích a různorodost krátkých lekcí. |
| Změna poměru směrů | V `lesson` uprav pole `directions`. | Úspěšnost a počet pokusů zvlášť pro každý směr. |

Při srovnání variant měň jeden parametr a použij stejné výchozí historie. Pro test pořadí opakuj losování mnohokrát. Pro posouzení učení odděl opravy od běžných pokusů. Statistiky zůstávají v prohlížeči.

## Statistiky a Dev stats

Nastavení otevřeš ozubeným kolečkem vpravo nahoře. Dev stats rozbalíš pod přehledem témat. Zavření tě vrátí ke stejné otázce. Pro ladění rozlišuj tři rozsahy.

- **Počítadlo profilu** ukládá dvojici `[věděl, nevěděl]` pod klíčem `knowledge-beam.english.v2:<profil>:counts`. Počítá každé hodnocení včetně oprav od zavedení této funkce. Starší odpovědi nelze přesně dopočítat. Počítadlo a bajt karty se zapisují samostatně, při chybě zápisu se mohou rozcházet.
- **Od načtení stránky** zahrnuje i změny tématu. Úspěšné opravy jsou počet odpovědí „věděl“ při plánované opravě dělený počtem všech hodnocených oprav. Obnovení stránky tato čísla vynuluje.
- **Pokrytí témat** zahrnuje každé ID s historií právě jednou. Procento ve sloupci „Chybovost“ je podíl chyb mezi všemi uchovanými odpověďmi tématu včetně odhadů z v1. Karta se sedmi známkami tedy přispívá sedmkrát víc než karta s jednou.

U aktuální karty najdeš také fyzické uložení. Pro ID 261 hledej blok 2, po dekódování Base64 čti bajt na offsetu 5 (šestý bajt). Šedé bity před žlutou zarážkou se ignorují. Zelená je úspěch, oranžová chyba. Použitá hodnota se může lišit od hodnoty v úložišti při převzetí v1 nebo neúspěšném zápisu. Pomlčka značí chybějící či nedostupný blok.

## Uložení v2

`app.js` předá známku do `review.record` a stejnou známkou posune generátor `practice`. Každé ID má jeden bajt. Nula značí nehodnocenou kartu. Nejvyšší nastavený bit je zarážka, nižší bity jsou odpovědi. Bit 0 je nejnovější, 1 znamená úspěch a 0 chybu. Při první odpovědi začni zarážkou 1, posuň doleva a připoj odpověď. Po zaplnění zachovej zarážku v bitu 7 a posledních sedm odpovědí. Například ✓ ✗ ✓ dá `00001101`. Bajt neuchovává čas, celkové počty ani příznak opravy. Klíč `knowledge-beam.english.v2:<profil>:last:<téma>` ukládá čas posledního hodnocení v milisekundách od epochy.

- Klíč v localStorage má tvar `knowledge-beam.english.v2:<encodeURIComponent(profile)>:<floor(id/128)>`. Pozice v bloku je `id % 128`. Zápis mění pouze dotčený blok.
- Blok má 128 bajtů a v Base64 zabere 172 znaků. Skutečná režie záleží na prohlížeči. Blok vznikne až při zápisu.
- Výchozí profil je `guest`. Seznam hráčů, aktivní ID, jména, režim ovládání a volby hlasu jsou pod `knowledge-beam.english.players.v1`. Přejmenování zachová ID i historii. Přepnutí spustí novou lekci s příslušnou instancí `createReview`. Profily neposkytují ověření identity ani ochranu před jiným uživatelem prohlížeče.
- Data jsou místní pro daný prohlížeč a origin. Beta a produkce je nesdílejí. Souběžné zápisy dvou oken do stejného bloku se mohou přepsat. Při chybě zápisu hra upozorní a drží výsledek v paměti. Další hodnocení téže karty zkusí zápis znovu.

### Přechod z v1

U hosta bez bajtu v2 hledá `legacyHistory` původní JSON podle kategorie, anglické věty nebo infinitivu a cílového slova. Poslední známku zná přesně. Ze zbývajících počtů odhadne až šest předchozích odpovědí. Pro pozici i použije rozdíl zaokrouhlených hodnot `i × úspěšnost` a `(i−1) × úspěšnost`. První nové hodnocení uloží doplněnou historii do v2, v1 ponechá beze změny. Pokud se před převodem změní text tvořící starý klíč, je pro dohledání v1 potřeba zachovat původní klíč jako alias.

### Rozšíření obsahu a formátu

První číslo řádku je trvalé počáteční ID. Pořadí ani pravopis na v2 nemají vliv. Při změně významu přiděl nové ID. Vyřazená ID nikdy znovu nepoužívej. Pro další položky použij **1860** a vyšší ID. Rozsah 1000–1859 je rezervován pro věty odvozené od původních sloves. Při přidání posuň tento údaj a aktualizuj testy.

| Zdroj | Rezervace na řádek |
|---|---|
| `content.js` – verbs, adjectives | 4 ID. +0 a +1 pro hlavní slovo, +2 a +3 pro podstatné jméno. V každé dvojici je první směr do AJ. |
| `content.js` – extraVerbs, extraAdjectives | 2 ID pro oba směry. Sloveso bez staršího vzoru má navíc dvě věty s ID +1000 a +1001. Stejná rezervace pro věty platí i u sloves se čtyřmi ID. |
| nouns | 2 ID pro oba směry |
| beSentences a `lesson.js` – irregular | 1 ID |
| patterns | 8 ID podle pevných posunů v `subjects`. Další podměty potřebují nový rozsah mimo stávající bloky. |

Nové téma přidej do nabídky v `index.html`, tvorby karet v `lesson` a seznamu `topics` pro náhodný režim. Uprav viditelnost směru v `app.js` a ověř unikátnost všech ID. Při změně bodování lze zachovat bajty. Při změně významu bitů nebo velikosti bloků použij nový prefix a převod ze staré verze.
