# Slovník AJ 2.0

- Hlavní agent předává dotazy, analýzy, úpravy i kontroly slovní zásoby AJ 2.0 jednomu podagentovi `slovnik`. U širšího úkolu mu svěř jen slovníkovou část. Podagent řeší zadání přímo a dál ho nedeleguje.
- Spusť jej s čistým kontextem, pokud to rozhraní umožňuje. Předej cíl, omezení, související rozhodnutí a odkazy na podklady. Pokud nejde vybrat pojmenovaného agenta, pověř běžného podagenta, aby načetl `developer_instructions` z `.codex/agents/slovnik.toml`. Bez podpory podagentů použij tyto pokyny přímo.
- Do hlavního vlákna vrať jen stručný výsledek, ověření a případné nejasnosti. Podklady a dlouhé seznamy ponech podagentovi, pokud je uživatel výslovně nežádá. Hlavní agent zajišťuje případný commit, sloučení a nasazení.

## Nasazování Angličtiny

- Pokud uživatel požádá o nasazení a výslovně neurčí jiný cíl, nasaď z feature větve na `english-beta` a z větve `master` na ostrý Worker `english`.
- Po sloučení změn do `master` nasaď výsledný stav na ostrý Worker `english` jako součást sloučení, pokud uživatel výslovně neurčí jinak. Další žádost o nasazení v tomto případě není potřeba.
- Betu z feature větve nasaď pouze na výslovnou žádost uživatele. Samotný commit ani push nasazení bety nespouští.
