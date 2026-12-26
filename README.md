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

V režimu střídání míří tři překlady z pěti do angličtiny. U slovíček lze říct nebo napsat zvýrazněné slovo i celé spojení, u gramatiky tvar i celou větu. Kontrola porovnává text s uloženými variantami. Nehodnotí jednotlivé hlásky ani všechny možné překlady. Mikrofon používej na localhostu, 127.0.0.1 nebo přes HTTPS. Bez přepisu můžeš podle podpory prohlížeče porovnat vlastní nahrávku se vzorem. Aplikace nahrávku neukládá na server. Přepis může využít službu výrobce prohlížeče.

- `index.html` - rozcestnik her
- `games/` - samostatne hry
- `shared/css/` - sdilene styly
- `shared/js/` - sdilena funkcionalita
- `start_server.py` - lokalni HTTP server pro vyvoj
