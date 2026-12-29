# Angličtina

## Spuštění a nasazení

Z kořene projektu spusť `python start_server.py` a otevři [Angličtinu](http://127.0.0.1:8000/). Pro jiný port použij například `python start_server.py --port 8138`. Stejná adresa a port zachovají přístup k místním výsledkům.

- Testy spustíš příkazem `node --test`.
- Soubory v `public/` nevyžadují sestavení. `worker.js` obsluhuje zpětnou vazbu na Cloudflare.
- Betu nasadíš příkazem `wrangler deploy --env beta`, ostrý English příkazem `wrangler deploy`. Před prvním nasazením zpětné vazby připrav odpovídající databázi.
- Štítek „beta“ se u názvu zobrazí jen na `english-beta.tailorlabs.workers.dev`.

## Zpětná vazba ke kartám

Tlačítko Zpětná vazba v horní liště otevře dialog „Odeslat ke kontrole“ pro právě zobrazenou kartu. Po potvrzení se uloží čas, ID a téma karty, její zadání, odpověď a případná poznámka. Úplně stejné odeslání se uloží jednou. Odeslání nevyžaduje hráčský účet a neodesílá jméno, hodnocení ani historii profilu.

### Místní kontrola

Při spuštění přes `python start_server.py` se hlášení ukládají do `.local/feedback.sqlite3`. Po aktualizaci kódu server jednou restartuj. Položky ke kontrole vypíše `python start_server.py --list-feedback`. Databáze je mimo veřejnou složku a server ji založí po prvním úspěšném odeslání.

### Kontrola na Cloudflare

Produkce používá D1 databázi `english-feedback` a beta `english-beta-feedback`. Přehled je v přihlášeném Cloudflare dashboardu v **D1 → příslušná databáze → Studio**. V tabulce `feedback` jsou ke kontrole řádky s prázdným `reviewed_at`. Při uzavření položky nastav `reviewed_at` na aktuální čas. Veřejný endpoint přijímá odeslání, výpis je dostupný pod účtem správce.

Před prvním nasazením vytvoř databázi příkazem `wrangler d1 create english-feedback` a spusť `wrangler d1 migrations apply english-feedback --remote`. Pro betu použij místo ní `english-beta-feedback` a u migrace přidej `--env beta`. Tyto příkazy vyžadují oprávnění k zápisu do D1. Při správě lze použít například:

```sh
wrangler d1 execute english-feedback --remote --command "SELECT * FROM feedback WHERE reviewed_at IS NULL ORDER BY id"
```

## Výchozí obtížnost

Úvod má dvě obrazovky. První vysvětluje ovládání, na druhé si vybereš obtížnost a jednu nebo více oblastí. „Jak na to“ v nastavení rozbalí stručnou nápovědu. Průběh úvodního odhadu vidíš nad volbou „Změnit obtížnost“. Profil s uloženým počítadlem odpovědí rovnou pokračuje v procvičování. Volba oblastí a směru překladu se pamatuje pro každého uživatele zvlášť.

Slovní zásoba zahrnuje podstatná jména, slovesa, frázová slovesa, přídavná jména a předložkové vazby. Přítomný čas procvičuje sloveso be i tvary ostatních sloves. Pod větou s mezerou je hned vidět český překlad. Nepravidelná slovesa jsou samostatná volba. V nabídce „Co procvičíme?“ můžeš libovolně kombinovat všech osm dílčích oblastí. Při automatickém odhadu a u lehčích variant jsou předem zaškrtnutá slovíčka a přítomný čas. Výslovnou volbu nepravidelných sloves průvodce zachová i při změně učebnice.

- „Odhadnout podle prvních odpovědí“ upravuje společný výchozí odhad podle prvních 12 samostatných hodnocení. Krátká oprava, trénink chyb ani opakovaný úspěch před termínem odhad nenavyšují. Pak se odhad ladí pro každou oblast a u slovní zásoby pro každý směr zvlášť.
- Začínám, Už se domluvím a Chci náročnější úlohy nastaví výchozí hodnotu 2, 12 nebo 21 na interní škále 1–30.
- Orientační volby podle učebnic vycházejí ze zařazení vydavatele pro [Bronze](https://www.wowenglish.com/wow-metodika/bronze-book/), [Silver](https://www.wowenglish.com/clanky/detail-rada-wow-new-edition-pokracuje-52/) a [Gold](https://www.wowenglish.com/clanky/detail-rada-wow-new-edition-pro-3-5-tridy-je-kompletni-59/). Start 4, 8 nebo 12 a příklady ze zdejšího slovníku jsou vlastní odhady. Nezaručují shodu s obsahem konkrétních lekcí. Žádná volba nezamkne obsah.
- Další možnosti vycházejí z řad [Kid’s Box](https://www.cambridge.org/elt/kidsbox/levels.asp) a [Project](https://www.venturesbooks.cz/eshop/9780194365321-project-3-student-s-book-22970). Kid’s Box 1–2, 3–4 a 5–6 navrhují start 2, 6 a 10. Project 1, 2 a 3 navrhují start 9, 13 a 17. Jde o naše orientační odhady.
- Výchozí obtížnost se v nastavení změní až po potvrzení „Použít nový odhad“. Známky, řady a termíny zůstanou. „Projít celý balíček“ vypne adaptivní řazení, přitom dál zaznamenává výsledky.

## Hlas čtení

V nastavení otevři „Hlas čtení“. Po výběru hlasu nebo zavření nabídky bez změny uslyšíš jednou „English is cool“. Ukázka funguje i s vypnutým automatickým čtením. Volba „Automaticky“ upřednostní britskou angličtinu, potom první dostupný anglický hlas. Každý hráč má vlastní volbu.

U trojic nepravidelných sloves oddělují tvary při čtení čárky. Při doplňování slovesa be zazní nejprve samotný správný tvar a pak celá věta.

## Co zažije hráč

U první otázky se nad tlačítkem ukáže nápověda pro aktuální ovládání. Zmizí při zavření křížkem nebo po odkrytí odpovědi. Samotné zavření nepřidá známku.

Při tažení prstem nebo myší se odpověď odkryje hned. Prvních 450 ms je tlačítko šedé, ukazuje „Zkontroluj odpověď“ a pohyb se nepočítá. Jakmile se objeví šipky, můžeš táhnout ze současné polohy nebo se tlačítka dotknout znovu. Prodleva platí jen jednou na kartu. Klávesnice a režim se dvěma tlačítky zůstávají bez prodlevy.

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

## Slovní zásoba Pre A1 a A1

Doplnili jsme chybějící hesla ze samostatných abecedních seznamů [Pre A1 Starters na stranách 4–7](https://www.cambridgeenglish.org/Images/739104-starters-movers-flyers-word-list-2025.pdf#page=4) a [A1 Movers na stranách 8–11](https://www.cambridgeenglish.org/Images/739104-starters-movers-flyers-word-list-2025.pdf#page=8). Vycházeli jsme z podstatných jmen, sloves a přídavných jmen včetně víceslovných spojení. Vynechali jsme osobní jména, zájmena, ostatní slovní druhy a samostatné skupiny písmen a čísel. Vybraná předložková spojení mají vlastní kategorii.

Pre A1 přidává 22 podstatných jmen, 8 sloves a 3 přídavná jména. A1 přidává 33 podstatných jmen, 4 slovesa, 3 přídavná jména a 3 frázová nebo ustálená slovesná spojení. Už procvičovaný význam jsme ponechali pod stávajícím ID, včetně variant jako „stomach-ache“ a „stomach ache“. U dalších variant může být cílem jedna reprezentativní podoba, například „take a photo“ pro „take a photo/picture“.

## Slovní zásoba A2

Rozšíření vychází z oddílu A2 Flyers na stranách 12–15 v [seznamu Cambridge 2025](https://www.cambridgeenglish.org/Images/739104-starters-movers-flyers-word-list-2025.pdf#page=12). Porovnání zahrnuje podstatná jména, slovesa a přídavná jména včetně víceslovných hesel, bez osobních jmen. Příklady, překlady i obtížnosti na škále aplikace jsou vlastní.

Přibylo 262 podstatných jmen, 67 slovesných položek (včetně významu „trvat“ u take) a 63 přídavných jmen.

## Slovní zásoba B1

Základem je abecední seznam na stranách 4–40 v [Cambridge B1 Preliminary a B1 Preliminary for Schools ze srpna 2025](https://www.cambridgeenglish.org/Images/506887-b1-preliminary-vocabulary-list.pdf#page=4). Obsahuje i jednodušší hesla. Stejně jako u A2 jsou zařazena podstatná jména, přídavná jména a slovesa včetně víceslovných výrazů. Příklady, české překlady i stupně obtížnosti jsou vlastní. Osobní jména, ostatní slovní druhy a samostatné doplňování z tematických příloh jsou vynechány.

Při porovnání se počítá slovní druh a význam. Zkratky, běžné pravopisné varianty a britské a americké protějšky jako „lift“ a „elevator“ se pro stejný význam sloučily. Původní karty i jejich historie zůstaly zachované. Různé významy téhož slova se rozlišují spojením, například „save a life“ pro záchranu života a „save money for a bike“ pro šetření na kolo.

Přibylo 1 474 podstatných jmen, 462 přídavných jmen, 398 sloves a 86 položek ve frázových slovesech. Celkem jde o 2 420 nových hesel ve dvou směrech a 954 vět v přítomném čase.

## Pokrytí Cambridge English

- **Papírové Young Learners.** Použili jsme tři samostatné abecední oddíly Pre A1 Starters, A1 Movers a A2 Flyers z vydání 2025. Kumulativní abecední seznamy od str. 17 a 23 opakují hesla z těchto úrovní. Mluvnický rejstřík od str. 31 a tematický rejstřík od str. 38 jsme samostatně nezařazovali. Pokrytí se týká vybraných slovních druhů a významů popsaných výše. Obrázkové slovníčky slouží k procvičování této slovní zásoby. [Cambridge Young Learners 2025](https://www.cambridgeenglish.org/Images/739104-starters-movers-flyers-word-list-2025.pdf#page=2) · [Příprava na Starters](https://www.cambridgeenglish.org/exams-and-tests/qualifications/young-learners/paper/starters/preparation/)
- **Digitální Young Learners.** Pre A1 Starters Digital a A1 Movers Digital mají vlastní abecední a tematické seznamy i přehled změn oproti papíru. Neproběhlo jejich systematické porovnání. Část položek už má karty, například „pond“ a „wardrobe“. Nově procvičujeme „acrobat“, „ice rink“ a „skate park“. Samostatné cíle jako „make friends“ a „swim shorts“ stále chybějí. [Cambridge Digital Wordlists](https://www.cambridgeenglish.org/br/Images/722860-dyl-wordlists.pdf#page=3)
- **A2 Key a A2 Key for Schools.** Společný seznam ze srpna 2025 jsme zatím samostatně nezpracovali. Obsahuje i cíle, které už procvičujeme, například „write down“ a „work out“ ve významu „cvičit“. Jiné chybějí, například „working hours“. Zvlášť uvádí slovní skupiny a tematický přehled. [A2 Key 2025](https://www.cambridgeenglish.org/Images/506886-a2-key-2020-vocabulary-list.pdf)
- **B1 Preliminary a B1 Preliminary for Schools.** Využili jsme společný abecední seznam. Tematická příloha vydání 2025 přeskupuje abecední hesla. Samostatnou kontrolou neprošly slovní skupiny z první přílohy ani všechny slovní druhy. [B1 Preliminary 2025](https://www.cambridgeenglish.org/Images/506887-b1-preliminary-vocabulary-list.pdf#page=3)
- **B2 a vyšší zkoušky.** Cambridge nevydává obecné zkouškové seznamy nad B1. English Vocabulary Profile nabízí širší referenci podle konkrétních významů až po C2. [Cambridge Research Notes](https://www.cambridgeenglish.org/Images/561337-key-preliminary-revisions-wordlists.pdf#page=4) · [English Vocabulary Profile](https://assets.cambridgeenglish.org/webinars/overview-of-cambridge-english-key-for-schools.pdf#page=16)

## Frázová slovesa

Samostatná kategorie má 139 položek. K deseti původním výrazům ze seznamu Minnesotské univerzity přibylo 86 výrazů z B1, 3 z A1, 27 z praktických situací, 12 z výběru B2 a „zip up“ ze školní a tematické sady. Každý význam má překlady v obou směrech a dvě věty v přítomném čase. U „take off“ se procvičuje „vzlétnout“ i „svléknout si“. Starší spojení jako „turn on“ a „turn off“ zůstávají mezi slovesy se svou historií. [Seznam 150 nejčastějších frázových sloves Minnesotské univerzity](https://ccaps.umn.edu/documents/DCP/ESL-150-Most-Common-Phrasal-Verbs.pdf)

## Praktická angličtina a předložky

Praktická sada přidává 65 hesel pro běžný rozhovor, cestování, nákupy, jídlo, zdraví, každodenní starosti a nenadálé situace. Pro „dávat pozor“ rozlišuje „pay attention“ při vyučování, „keep an eye on“ při hlídání dětí a „watch out“ při nebezpečí. Předložky mají dalších 35 položek. Procvičují samostatné „without“ i celá spojení, například „on the bus“, „in the car“ a „at the beach“. Výrazy „have got“, „let's“ a „would like“ mají překladové karty bez automaticky odvozených vět.

## Slovní zásoba B2

Praktický výběr přidává 50 hesel B2 pro práci, plánování, cestování a řešení problémů. Patří sem například „request reimbursement“, „rule out a fault“ a „miss out on a discount“. Jde o autorský výběr a odhad úrovně pro daný význam a spojení. Nová hesla přidávají 100 překladových karet a 40 vět v přítomném čase.

## Častá slova a školní témata

Nová sada má 96 hesel. Přidává 66 podstatných jmen, 17 sloves, 12 přídavných jmen a jedno frázové sloveso. Výsledkem je 192 karet překladu a 36 vět v přítomném čase. Odhady CEFR rozdělují hesla na 13 A1, 36 A2, 34 B1 a 13 B2. Základní obtížnost spojení je 7–23, výsledné karty jsou na stupních 6–26.

Výběr 64 hesel vychází z frekvenčního pořadí New General Service List 1.2. Tvar jsme nejdřív porovnali s procvičovanými cíli, pak ověřili slovní druh a význam. Přidali jsme nové cíle jako „task“ i jiné významy dosavadních tvarů, například „answer“ pro odpověď na otázku vedle zvednutí telefonu. Varianty jsme zohlednili, například britské „programme“ pro nový význam hesla „program“. Příklady, české překlady, obtížnost i CEFR jsme určili pro konkrétní použití. CEFR jsme u vybraných hesel, například „answer“, „church“ a „maintain“, porovnali s Oxfordem. [Oxford 3000 podle CEFR](https://www.oxfordlearnersdictionaries.com/external/pdf/wordlists/oxford-3000-5000/The_Oxford_3000_by_CEFR_level.pdf)

Dalších 32 hesel doplňuje běžné školní okruhy. Patří mezi ně škola, cestování a počasí v návaznosti na Project, třída a zvířata podle témat Kid’s Box a každodenní situace a vesmír v návaznosti na Wow!English. V katalogu je najdeš podle štítků jako `school`, `weather`, `animals` a `space`. Řazení podle konkrétních lekcí těchto učebnic v aplikaci není. [Project 1](https://www.oup.es/wp-content/uploads/2025/03/Project4E-Upgraded_SB1_TableofContents.pdf#page=1) · [Project 2](https://www.oup.es/wp-content/uploads/2025/03/Project4E-Upgraded_SB2_TableofContents.pdf#page=1) · [Kid’s Box](https://assets.cambridge.org/97884132/24411/frontmatter/9788413224411_frontmatter.pdf#page=4) · [Wow!English](https://www.wowenglish.com/en/frequently-asked-questions/)

Zdroj hesel označených `ngsl` je **New General Service List 1.2** od Charlese Brownea, Brenta Culligana a Josepha Phillipse. Členství a frekvenční pořadí jsme ověřovali ve zveřejněné distribuci Wordecks. Její přiřazení úrovní jsme nepřebírali. Úprava zahrnuje zkrácený výběr, vlastní významy, fráze, české překlady a metadata. Data v `public/general-vocabulary.js` jsou dostupná pod licencí CC BY-SA 4.0. [NGSL 1.2](https://www.newgeneralservicelist.com/new-general-service-list) · [Wordecks](https://wordecks.app/ngsl/) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

Celkem je tu 3 490 položek ve dvou směrech, 1 632 vět pro přítomný čas, 30 vět pro be a 87 nepravidelných sloves. To je 8 729 karet a 8 624 samostatně plánovaných dovedností.

## Výběr tréninku

- V přítomném čase se střídá 743 různých sloves a slovesných spojení včetně have/has. U víceslovných spojení se mění jen první slovo, například „have to“ na „has to“ nebo „be made of“ na „is made of“ a „are made of“. U počasí se střídá kladná a záporná věta, například „It rains“ a „It doesn't rain“.
- Modální slovesa can, could, may, might, must, ought, shall, should, will a would se procvičují pouze v překladech. Totéž platí pro minulou vazbu „used to“ a sloveso „afford“, které se v tomto významu běžně pojí s „can“ nebo „could“.
- Běžné losování přeskočí slovesa z šesti posledních tahů, pokud má jinou možnost. Časté vzory dostanou místo průběžně i při malé váze. Plánované opravy mají přednost.
- Detail tématu řadí karty podle počtu chyb v uchované historii. Při shodě rozhoduje vyšší podíl chyb. „Procvičit moje chyby“ připraví 6–39 otázek podle počtu chybných karet v otevřené oblasti. Vybere až 30 nejčastěji chybných karet v původním směru a proloží je dalšími otázkami z téže oblasti. Hodnocení se uloží. Po skončení kola nebo volbou „Zpět k otázce“ se vrátíš k rozdělané otázce.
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

U aktuální otázky najdeš ID karty, pojmu i dovednosti, obtížnost 1–30, oblast a směr, text zadání a řešení, označení CEFR se zdrojem a případné tematické štítky. Pokrok hráče zahrnuje až sedm známek, fázi a termín opakování. Ze známek se počítá váha otázky.

V katalogu můžeš vyhledávat podle textu, ID, oblasti, CEFR nebo štítku a řadit podle obtížnosti. Při dotazu `ngsl nouns` se musí shodovat obě části dotazu. Vyhledávání ignoruje diakritiku a velikost písmen. Výsledky zahrnují oba směry překladu i výskyty v příkladech. Pro přesné ověření, zda je výraz samostatný cíl, použij `words(topic)` a pole `english`, případně `catalog()` a odpovědi překladových karet.

Všechny karty mají označení CEFR. „Cambridge“ u překladových karet označuje seznam, ze kterého bylo heslo převzato. Hodnota se může lišit od úrovně, na které se s daným významem žák setká poprvé. Ostatní přiřazení jsou autorské odhady podle běžnosti, významu a náročnosti spojení nebo tvaru. Věty v přítomném čase zohledňují obtížnost použité slovní zásoby, takže pokročilejší označení může mít i věta s jednoduchou gramatikou. Model učení pracuje s interní obtížností od 1 do 30.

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

Každá věta na doplnění slovesa má v `translations.js` český překlad pod ID karty. Překlady dvojic vět přidej pod ID první věty. Původní frázová slovesa je načítají z `phrasal.js`, slovesa B1 z `preliminary-sentences.js` a další věty ze `supplemental-sentences.js`. Podměty určuje `preliminarySubjects` nebo `supplementalSubjects` podle ID významu.

První číslo řádku je trvalé počáteční ID. Pořadí ani pravopis na v2 nemají vliv. Při změně významu přiděl nové ID. Vyřazená ID nikdy znovu nepoužívej. Původní věty mají rezervováno 1000–1859 a dovednosti 2000–2859 a 2900–2902. A2 má vyhrazeno 3000–3999 pro překlady, 4000–4999 pro věty a 5000–5999 pro jejich dovednosti. První sada frázových sloves má ve stejném pořadí rezervováno 6000–6999, 7000–7999 a 8000–8999. Při přidání aktualizuj počty a ověř unikátnost ID i sdílení termínů v testech.

B1 využívá 9000–9799 pro slovesa a 9800–9999 pro frázová slovesa. Věty mají 10000–10999 a jejich dovednosti 11000–11999. Přídavná jména mají 12000–12999 a podstatná 13000–15999.

Pre A1, A1 a praktická sada využívají 16000–16999, věty 17000–17999 a jejich dovednosti 18000–18999. Předložková spojení mají překlady v rozsahu 19000–19999. B2 využívá 20000–20499 pro překlady, 21000–21499 pro věty a 22000–22499 pro jejich dovednosti. Rozsahy 20500–20999, 21500–21999 a 22500–22999 jsou rezervované pro vyřazenou sadu C1. Její ID se znovu nepoužívají.

Frekvenční a tematická sada má vyhrazeno 23000–23999 pro překlady, 24000–24999 pro věty a 25000–25999 pro jejich dovednosti. Další samostatný blok začíná na **26000**.

Registr `vocabularySources` spojuje moduly podle témat a může dodat `cefr` a `cefrSource`. Odhady u starší slovní zásoby využívají základní obtížnost s výjimkami podle jednotlivých významů. Gramatické karty mají vždy `cefrSource: "estimate"`. Za volitelným českým zvýrazněním může být pole `tags` se štítky témat nebo původu, například `travel`, `school`, `space` a `ngsl`. Štítky slouží k vyhledávání v katalogu.

| Zdroj | Rezervace na řádek |
|---|---|
| Doplňkové moduly v `vocabularySources` | 2 ID pro oba směry. Druhé číslo je základní obtížnost. U sloves rezervuj také oba tvary vět na +1000 a +1001 a jejich dovednosti na +2000 a +2001. |
| `content.js` – verbs, adjectives | 4 ID. +0 a +1 pro hlavní slovo, +2 a +3 pro podstatné jméno. V každé dvojici je první směr do AJ. |
| `content.js` – extraVerbs, extraAdjectives | 2 ID pro oba směry. Sloveso bez staršího vzoru má navíc dvě věty s ID +1000 a +1001. Stejná rezervace pro věty platí i u sloves se čtyřmi ID. |
| nouns | 2 ID pro oba směry |
| beSentences a `lesson.js` – irregular | 1 ID |
| patterns | 8 ID podle pevných posunů v `subjects`. Další podměty potřebují nový rozsah mimo stávající bloky. |

Nové téma přidej do nabídky v `index.html`, tvorby karet v `lesson` a seznamu `topics` pro náhodný režim. Uprav viditelnost směru v `app.js` a ověř unikátnost všech ID. Při změně bodování lze zachovat bajty. Při změně významu bitů nebo velikosti bloků použij nový prefix a převod ze staré verze.
