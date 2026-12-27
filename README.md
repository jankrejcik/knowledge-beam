# Detske vzdelavaci hry

Kolekce samostatnych HTML a JavaScript her pro deti. Kazda hra ma vlastni slozku v `games/` a muze pouzivat sdilene soubory ze slozky `shared/`.

## Spusteni

V koreni projektu spustte:

```powershell
python start_server.py
```

Potom v prohlizeci otevrete `http://localhost:8000`.

Pro jiný port pouzijte napriklad `python start_server.py --port 8080`.

## Struktura

Nové předmětové moduly mají vlastní složku v `subjects/`. [Angličtina 2.0](subjects/anglictina/) načítá slovník a věty se slovesem be z `games/anglictina/questions.js`. Server proto spouštěj z kořene repozitáře.

V režimu střídání míří tři překlady z pěti do angličtiny. Stiskem spodního tlačítka odkryješ odpověď. Tažením doprava označíš „Věděl jsem“, nahoru „Nevěděl jsem“. Na klávesnici použij mezerník nebo Enter a potom šipku. V nastavení můžeš zvolit dvě samostatná tlačítka, přepnout hráče, vybrat anglický hlas dostupný v prohlížeči nebo [procvičit chyby](subjects/anglictina/README.md).

- `index.html` - rozcestnik her
- `games/` - samostatne hry
- `shared/css/` - sdilene styly
- `shared/js/` - sdilena funkcionalita
- `start_server.py` - lokalni HTTP server pro vyvoj
