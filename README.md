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

- `index.html` - rozcestnik her
- `games/` - samostatne hry
- `shared/css/` - sdilene styly
- `shared/js/` - sdilena funkcionalita
- `start_server.py` - lokalni HTTP server pro vyvoj