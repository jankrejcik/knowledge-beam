# Angličtina

## Spuštění a nasazení

Z kořene projektu spusť `python start_server.py` a otevři [Angličtinu](http://127.0.0.1:8000/). Pro jiný port použij například `python start_server.py --port 8138`. Stejná adresa a port zachovají přístup k místním výsledkům.

- Testy spustíš příkazem `node --test`.
- Ve složce `public/` jsou všechny soubory aplikace. Nevyžadují sestavení.
- Betu nasadíš příkazem `wrangler deploy --name english-beta --assets ./public --compatibility-date 2026-01-01`.
- Štítek „beta“ se u názvu zobrazí jen na `english-beta.tailorlabs.workers.dev`.

## Výchozí obtížnost

Úvod má dvě obrazovky. První vysvětluje ovládání, na druhé si vybereš obtížnost a jednu nebo více oblastí. „Jak na to“ v nastavení rozbalí stručnou nápovědu. Průběh úvodního odhadu vidíš nad volbou „Změnit obtížnost“. Profil s uloženým počítadlem odpovědí rovnou pokračuje v procvičování. Volba oblastí a směru překladu se pamatuje pro každého uživatele zvlášť.

Slovní zásoba zahrnuje podstatná jména, slovesa, frázová slovesa a přídavná jména. Přítomný čas procvičuje sloveso be i tvary ostatních sloves. Pod větou s mezerou je hned vidět český překlad. Nepravidelná slovesa jsou samostatná volba. V nabídce „Co procvičíme?“ můžeš libovolně kombinovat všech sedm dílčích oblastí. Při automatickém odhadu a u lehčích variant jsou předem zaškrtnutá slovíčka a přítomný čas. Výslovnou volbu nepravidelných sloves průvodce zachová i při změně učebnice.

- „Odhadnout podle prvních odpovědí“ upravuje společný výchozí odhad podle prvních 12 samostatných hodnocení. Krátká oprava, trénink chyb ani opakovaný úspěch před termínem odhad nenavyšují. Pak se odděleně ladí jedenáct oblastí včetně obou směrů u každé kategorie slovní zásoby.
- Začínám, Už se domluvím a Chci náročnější úlohy nastaví výchozí hodnotu 2, 12 nebo 21 na interní škále 1–30.
- Orientační volby podle učebnic vycházejí ze zařazení vydavatele pro [Bronze](https://www.wowenglish.com/wow-metodika/bronze-book/), [Silver](https://www.wowenglish.com/clanky/detail-rada-wow-new-edition-pokracuje-52/) a [Gold](https://www.wowenglish.com/clanky/detail-rada-wow-new-edition-pro-3-5-tridy-je-kompletni-59/). Start 4, 8 nebo 12 a příklady ze zdejšího slovníku jsou vlastní odhady. Nezaručují shodu s obsahem konkrétních lekcí. Žádná volba nezamkne obsah.
- Další možnosti vycházejí z řad [Kid’s Box](https://www.cambridge.org/elt/kidsbox/levels.asp) a [Project](https://www.venturesbooks.cz/eshop/9780194365321-project-3-student-s-book-22970). Kid’s Box 1–2, 3–4 a 5–6 navrhují start 2, 6 a 10. Project 1, 2 a 3 navrhují start 9, 13 a 17. Jde o naše orientační odhady.
- Výchozí obtížnost se v nastavení změní až po potvrzení „Použít nový odhad“. Známky, řady a termíny zůstanou. „Projít celý balíček“ vypne adaptivní řazení, přitom dál zaznamenává výsledky.

## Hlas čtení

V nastavení otevři „Hlas čtení“. Po výběru hlasu nebo zavření nabídky bez změny uslyšíš jednou „English is cool“. Ukázka funguje i s vypnutým automatickým čtením. Volba „Automaticky“ upřednostní britskou angličtinu, potom první dostupný anglický hlas. Každý hráč má vlastní volbu.

U trojic nepravidelných sloves oddělují tvary při čtení čárky. Při doplňování slovesa be po osobním zájmenu dostane hlas zájmeno a zbytek věty odděleně, aby například „we are“ nezkrátil na „we’re“.

## Co zažije hráč

U první otázky se nad tlačítkem ukáže nápověda pro aktuální ovládání. Zmizí při zavření křížkem nebo po odkrytí odpovědi. Samotné zavření nepřidá známku.

Při tažení prstem nebo myší se odpověď odkryje hned. První sekundu je tlačítko šedé, ukazuje „Zkontroluj odpověď“ a pohyb se nepočítá. Jakmile se objeví šipky, můžeš táhnout ze současné polohy nebo se tlačítka dotknout znovu. Prodleva platí jen jednou na kartu. Klávesnice a režim se dvěma tlačítky zůstávají bez prodlevy.

Hráč se hodnotí sám. Doprava znamená „věděl jsem“, nahoru „nevěděl jsem“. Stejně fungují šipky po odkrytí odpovědi. V nastavení může místo gesta zvolit dvě tlačítka. Stisk ukáže odpověď, po uvolnění se nabídnou obě známky. Samotné odkrytí, přehrání nebo zrušení gesta historii nemění.

| Situace | Chování |
|---|---|
| Nová karta | Má základní váhu 1. |
| Chyba v běžném režimu | Stejná karta včetně směru se vrátí po čtyřech dalších kartách, i přes konec balíčku. |
| Chyba v kombinaci oblastí nebo v celém přítomném čase | Každé kolo obsahuje jednu kartu z každé zahrnuté kategorie. Chyba z prvního kola se vrátí ve třetím. Mezitím přijde jedna jiná karta téže kategorie. |
| Chyba při opravném pokusu | Započítá se do historie. Další okamžitý opravný pokus nevytvoří, aby hráč postupoval i při sérii chyb. |
| Celý balíček | Slabší karty mají vyšší šanci přijít dříve. V základním průchodu přijde každá položka jednou, opravy jsou navíc. |
| Změna tématu, směru nebo obnovení stránky | Zahodí rozpracované pořadí a čekající opravy. Nové pořadí vychází z uložené historie. |

Slovíčka mají samostatnou historii pro každý směr i pro různé cíle ve stejné frázi. Kombinace sdílejí výsledky s jednotlivými kategoriemi. „Střídat 3:1“ přiděluje napříč vybranými slovními druhy ze čtyř běžných překladů tři do AJ a jeden do ČJ. Opravy zachovají původní směr a do poměru se nepočítají. Gramatika a nepravidelná slovesa směr nemají.

### Kontrola dvou tlačítek na dotykovém displeji

V režimu „Dvě tlačítka“ krátce klepni na „Ukázat odpověď“ ve čtvrtině šířky a při dalším pokusu ve třech čtvrtinách. Střed leží v mezeře mezi volbami a sám chybu neodhalí. Pokaždé musí zůstat stejná otázka s řešením a oběma volbami. Počet hodnocení se musí zvýšit přesně o jedno až po druhém klepnutí. Zkus i volbu na opačné straně.

Mobilní prohlížeč může po `pointerup` nad původním tlačítkem poslat `click` už na novou volbu. Pro hodnocení dotykem či myší proto vyžadujeme `pointerdown` na stejné volbě. Ověř také ovládání klávesami Enter a mezerník.

## Řady správných odpovědí

„Věděl jsem“ prodlouží celkovou řadu a řadu aktuálního tématu. „Nevěděl jsem“ přeruší obě tyto řady, ostatní témata zůstanou beze změny. Platí to i pro opravy a smíšený režim. Upozornění na celkovou řadu se ukáže při 3, 10, 15, 20, 30, 50 a následně po každých 50 úspěších.

Klíč `knowledge-beam.english.v2:<profil>:streaks` uchovává aktuální délku a rekord celkově i za každé téma. Při změně tématu nebo návratu do aplikace řada pokračuje. Z dřívějších souhrnů chybí pořadí odpovědí, takže se rekordy počítají až od přidání této funkce.

## Slovní zásoba A2

Rozšíření vychází z oddílu A2 Flyers na stranách 12–15 v [seznamu Cambridge 2025](https://www.cambridgeenglish.org/Images/739104-starters-movers-flyers-word-list-2025.pdf#page=12). Porovnání zahrnuje podstatná jména, slovesa a přídavná jména včetně víceslovných hesel, bez osobních jmen. Seznamy Pre A1 a A1 se doplní zvlášť. Příklady, překlady i obtížnosti na škále aplikace jsou vlastní.

Přibylo 262 podstatných jmen, 67 slovesných položek (včetně významu „trvat“ u take) a 63 přídavných jmen.

## Slovní zásoba B1

Základem je abecední seznam na stranách 4–40 v [Cambridge B1 Preliminary a B1 Preliminary for Schools ze srpna 2025](https://www.cambridgeenglish.org/Images/506887-b1-preliminary-vocabulary-list.pdf#page=4). Obsahuje i jednodušší hesla. Stejně jako u A2 jsou zařazena podstatná jména, přídavná jména a slovesa včetně víceslovných výrazů. Příklady, české překlady i stupně obtížnosti jsou vlastní. Osobní jména, ostatní slovní druhy a samostatné doplňování z tematických příloh jsou vynechány.

Při porovnání se počítá slovní druh a význam. Zkratky, běžné pravopisné varianty a britské a americké protějšky jako „lift“ a „elevator“ se pro stejný význam sloučily. Původní karty i jejich historie zůstaly zachované. Různé významy téhož slova se rozlišují spojením, například „save a life“ pro záchranu života a „save money for a bike“ pro šetření na kolo.

Přibylo 1 474 podstatných jmen, 462 přídavných jmen, 398 sloves a 86 položek ve frázových slovesech. Celkem jde o 2 420 nových hesel ve dvou směrech a 954 vět v přítomném čase.

## Frázová slovesa

Samostatná kategorie má 96 položek. K deseti výrazům ze [seznamu 150 nejčastějších frázových sloves Minnesotské univerzity](https://ccaps.umn.edu/documents/DCP/ESL-150-Most-Common-Phrasal-Verbs.pdf) přibyly výrazy z B1. Každý význam má překlady v obou směrech a dvě věty v přítomném čase. U „take off“ se procvičuje „vzlétnout“ i „svléknout si“. Starší spojení jako „turn on“ a „turn off“ zůstávají mezi slovesy se svou historií.

Celkem je tu 3 168 položek ve dvou směrech, 1 466 vět pro přítomný čas, 30 vět pro be a 87 nepravidelných sloves. To je 7 919 karet a 7 814 samostatně plánovaných dovedností.

## Výběr tréninku

- Ve 3. osobě se střídá 672 různých sloves a slovesných spojení včetně have/has. U víceslovných spojení se mění jen první slovo, například „have to“ na „has to“ nebo „be made of“ na „is made of“ a „are made of“. U počasí se střídá kladná a záporná věta, například „It rains“ a „It doesn't rain“.
- Modální slovesa can, could, may, might, must, ought, shall, should, will a would se procvičují pouze v překladech. Totéž platí pro minulou vazbu „used to“ a sloveso „afford“, které se v tomto významu běžně pojí s „can“ nebo „could“.
- Běžné losování přeskočí slovesa z šesti posledních tahů, pokud má jinou možnost. Časté vzory dostanou místo průběžně i při malé váze. Plánované opravy mají přednost.
- Detail tématu řadí karty podle počtu chyb v uchované historii. Při shodě rozhoduje vyšší podíl chyb. Cílené kolo vybírá z prvních deseti položek v původním směru. Mezi stejnými otázkami jsou tři další tahy. Každý čtvrtý tah doplňuje jiná karta tématu. „Procvičit moje chyby“ se týká jen otevřené oblasti ve statistikách. Hodnocení se uloží. Po dvanácti odpovědích nebo volbou „Zpět k otázce“ se vrátíš k rozdělané otázce s původním výběrem oblastí a směru.
- U sloves get, learn a shine se po odkrytí ukáže poznámka k variantám. Podklady uvádí [Cambridge Grammar](https://dictionary.cambridge.org/grammar/british-grammar/british-english) a [heslo shine](https://dictionary.cambridge.org/dictionary/english/shine).

## Jak ladit výběr

V adaptivním režimu vybírá `selection.js` do 120 karet v rámci zvolené oblasti. Při střídání směrů se kapacita dělí na poloviny, v náhodném režimu se rovnoměrně dělí mezi vybrané oblasti. Výběr se doplňuje nejpozději po 20 běžných tazích daného směru nebo při změně dne. Limit platí pro aktivní výběr, celý katalog zůstává načtený. Při doplnění projdeme kandidáty jednou a z každé skupiny seřadíme nejvýše tolik karet, kolik se vejde do výběru.

Losování míří ve 45 % na aktuální obtížnost, ve 20 % o tři stupně výš, ve 20 % na opakování, v 10 % o čtyři stupně níž a v 5 % na náročnější průzkum. Jde o cíle, výsledný poměr ovlivní dostupné úlohy, váha, mezera od poslední otázky i termíny. S rostoucím počtem čekajících opakování ubývá prostoru pro nové položky. Po chybě má přednost rychlá oprava.

Odhad úrovně v `learning.js` se posouvá podle rozdílu mezi výsledkem a očekávanou pravděpodobností úspěchu. Při shodné obtížnosti je odhad 83 %. Pro úvodní rozřazení má odpověď větší vliv než později. Tato čísla slouží k ladění a nemají význam standardizované zkoušky.

### Pojmy, dovednosti a termíny

`curriculum.js` propojuje položky třemi čísly. ID karty určuje přesnou otázku, pojem spojuje například sloveso catch s jeho tvary a ID dovednosti určuje společný termín pro stejnou znalost. Překlady do češtiny a angličtiny mají různé dovednosti. Věty trénující stejné sloveso ve stejném tvaru sdílejí termín, ale zachovávají zvláštní historii chyb.

- V rámci prefixu v2 používá `levels` malý objekt odhadů a `plan:<blok>` kalendář pro 128 dovedností. Tři bajty na dovednost tvoří den od 1. 1. 1970 v místním kalendáři (16 bitů, nižší bajt první) a stupeň opakování. Blok má 384 bajtů před převodem na 512 znaků Base64. Do úložiště se zapíše až při první odpovědi v bloku.
- Úspěšná vybavení po termínu posouvají další kontrolu o 1, 3, 7, 14, 30 a 90 dní. Po třetím úspěchu s odstupem se dovednost počítá jako zvládnutá. Chyba ji vrací do učení s kontrolou následující den. Úspěch při okamžité opravě zůstane v historii, interval neprodlouží.
- Historie z dřívějších verzí dál ovlivňuje výběr. Staré pokusy nemají ověřené datum a počítají se do rozpracovaných dovedností do nového ověření. Počet k opakování zahrnuje i zvládnuté dovednosti.
- Zvládnutí za poslední týden počítá dovednosti, které jsou na třetím stupni a dosáhly ho v posledních sedmi kalendářních dnech. Po další chybě se z přehledu odečtou.

### Váha historie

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

V režimu „Projít celý balíček“ funkce `fullPicker` v `lesson.js` každé kartě vylosuje klíč `-ln(1-U) / váha`, kde U je rovnoměrné náhodné číslo z [0, 1). Nejmenší klíč vyhrává. Ze dvou karet s vahami 2 a 0,5 přijde první před druhou v 80 % losování. Přednost mají naplánované opravy. Při běžném výběru se přeskočí nedávno zobrazená ID, pokud zbývá jiná možnost. Pořadí se přepočítá až při sestavení dalšího balíčku daného tématu.

| Co chceme změnit | Kde a jak | Co sledovat |
|---|---|---|
| Rychlejší návrat po chybě | V `practice` sniž `retryGap` ze 4, u náhodného režimu z 1. Jednotkou je tah daného balíčku. | Úspěch při opravě a při příštím běžném výskytu téže karty. Příliš krátká mezera může měřit jen krátkodobou paměť. |
| Větší vliv poslední odpovědi oproti starším | Ve `weight` sniž 0,6. | Jak rychle se po sérii chyb karta vrací k běžné prioritě. |
| Větší rozdíl mezi slabými a silnými | Ve `weight` zvyš základ mocniny 2. Hodnota 1 vypne vážení. | Podíl nových karet v prvních 20 tazích a různorodost krátkých lekcí. |
| Změna poměru směrů | Uprav `mixedDirections` v `lesson.js`. | Úspěšnost a počet pokusů zvlášť pro každý směr. |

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

Každá věta na doplnění slovesa má v `translations.js` český překlad pod ID karty. Překlady dvojic vět přidej pod ID první věty. Původní frázová slovesa je načítají z `phrasal.js`, všechna slovesa B1 z `preliminary-sentences.js`. Zvláštní podměty B1 určuje `preliminarySubjects` podle ID významu.

První číslo řádku je trvalé počáteční ID. Pořadí ani pravopis na v2 nemají vliv. Při změně významu přiděl nové ID. Vyřazená ID nikdy znovu nepoužívej. Pro další blok použij **16000** a vyšší ID. Původní věty mají rezervováno 1000–1859 a dovednosti 2000–2859 a 2900–2902. A2 má vyhrazeno 3000–3999 pro překlady, 4000–4999 pro věty a 5000–5999 pro jejich dovednosti. První sada frázových sloves má ve stejném pořadí rezervováno 6000–6999, 7000–7999 a 8000–8999. Při přidání aktualizuj počty a ověř unikátnost ID i sdílení termínů v testech.

B1 využívá 9000–9799 pro slovesa a 9800–9999 pro frázová slovesa. Věty mají 10000–10999 a jejich dovednosti 11000–11999. Přídavná jména mají 12000–12999 a podstatná 13000–15999.

| Zdroj | Rezervace na řádek |
|---|---|
| `flyers.js`, `phrasal.js`, `preliminary.js`, `preliminary-adjectives.js`, `preliminary-nouns.js` | 2 ID pro oba směry. Druhé číslo je základní obtížnost. U sloves rezervuj také oba tvary vět na +1000 a +1001 a jejich dovednosti na +2000 a +2001. |
| `content.js` – verbs, adjectives | 4 ID. +0 a +1 pro hlavní slovo, +2 a +3 pro podstatné jméno. V každé dvojici je první směr do AJ. |
| `content.js` – extraVerbs, extraAdjectives | 2 ID pro oba směry. Sloveso bez staršího vzoru má navíc dvě věty s ID +1000 a +1001. Stejná rezervace pro věty platí i u sloves se čtyřmi ID. |
| nouns | 2 ID pro oba směry |
| beSentences a `lesson.js` – irregular | 1 ID |
| patterns | 8 ID podle pevných posunů v `subjects`. Další podměty potřebují nový rozsah mimo stávající bloky. |

Nové téma přidej do nabídky v `index.html`, tvorby karet v `lesson` a seznamu `topics` pro náhodný režim. Uprav viditelnost směru v `app.js` a ověř unikátnost všech ID. Při změně bodování lze zachovat bajty. Při změně významu bitů nebo velikosti bloků použij nový prefix a převod ze staré verze.
