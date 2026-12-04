# wordcircle-bot-api

Small Rust REST service that exposes pure bot logic (games catalog, leaderboard formatting, text templates, bridge payload validation, UTF-16 cutting, version lookup) for WordCircle.

## Run

```bash
cargo run --manifest-path services/bot-api/Cargo.toml
# PORT=8787 by default
```

## Endpoints

- `GET /health` - health check
- `GET /games?lang=de&q=` - list/match games
- `GET /games/{id}?lang=de` - game details
- `POST /games/format-top` - format leaderboard HTML (`{name,scores:[{position,first_name,score}],limit}`)
- `POST /text` - render bot text (`{lang,key,vars,legal_base_url?,support_contact?}`)
- `POST /bridge/is-payload` - validate bridge payload (`{payload}`)
- `POST /bridge/cut` - cut string by UTF-16 units (`{value,units}`)
- `GET /version` - resolve app version (`APP_VERSION` or nearest `package.json`)

## Tests

```bash
cargo test --manifest-path services/bot-api/Cargo.toml
```
