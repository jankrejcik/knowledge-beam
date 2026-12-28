# Slovník AJ 2.0

- Hlavní agent předává dotazy, analýzy, úpravy i kontroly slovní zásoby AJ 2.0 jednomu podagentovi `slovnik`. U širšího úkolu mu svěř jen slovníkovou část. Podagent řeší zadání přímo a dál ho nedeleguje.
- Spusť jej s čistým kontextem, pokud to rozhraní umožňuje. Předej cíl, omezení, související rozhodnutí a odkazy na podklady. Pokud nejde vybrat pojmenovaného agenta, pověř běžného podagenta, aby načetl `developer_instructions` z `.codex/agents/slovnik.toml`. Bez podpory podagentů použij tyto pokyny přímo.
- Do hlavního vlákna vrať jen stručný výsledek, ověření a případné nejasnosti. Podklady a dlouhé seznamy ponech podagentovi, pokud je uživatel výslovně nežádá. Hlavní agent zajišťuje případný commit, sloučení a nasazení.
