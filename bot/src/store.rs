use deadpool_postgres::{Manager, ManagerConfig, Pool, RecyclingMethod};
use tokio_postgres::NoTls;

pub type Db = Pool;

const SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS donations (
    telegram_payment_charge_id text PRIMARY KEY,
    telegram_user_id bigint NOT NULL,
    amount integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
)";

const GAMES_SCHEMA: &str = "
CREATE TABLE IF NOT EXISTS group_games (
    chat_id bigint NOT NULL,
    game text NOT NULL,
    message_id bigint NOT NULL,
    posted_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (chat_id, game)
)";

pub async fn connect(database_url: &str) -> Result<Db, Box<dyn std::error::Error + Send + Sync>> {
    let pg_config: tokio_postgres::Config = database_url.parse()?;
    let mgr_config = ManagerConfig {
        recycling_method: RecyclingMethod::Fast,
    };
    let mgr = Manager::from_config(pg_config, NoTls, mgr_config);
    let pool = Pool::builder(mgr).max_size(3).build()?;
    // create tables
    let client = pool.get().await?;
    client.batch_execute(SCHEMA).await?;
    client.batch_execute(GAMES_SCHEMA).await?;
    Ok(pool)
}

pub async fn record_donation(pool: &Db, charge_id: &str, user_id: i64, amount: i64) -> Result<bool, Box<dyn std::error::Error + Send + Sync>> {
    let client = pool.get().await?;
    let n = client
        .execute(
            "INSERT INTO donations (telegram_payment_charge_id, telegram_user_id, amount) VALUES ($1, $2, $3) \
             ON CONFLICT (telegram_payment_charge_id) DO NOTHING",
            &[&charge_id, &user_id, &(amount as i32)],
        )
        .await?;
    Ok(n == 1)
}

pub async fn total_for(pool: &Db, user_id: i64) -> Result<i64, Box<dyn std::error::Error + Send + Sync>> {
    let client = pool.get().await?;
    let row = client
        .query_one(
            "SELECT COALESCE(SUM(amount), 0)::bigint AS total FROM donations WHERE telegram_user_id = $1",
            &[&user_id],
        )
        .await?;
    let total: i64 = row.get("total");
    Ok(total)
}

#[derive(Debug, Clone)]
pub struct PostedGame {
    pub game: String,
    pub message_id: i64,
}

pub async fn remember_game(pool: &Db, chat_id: i64, game: &str, message_id: i64) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let client = pool.get().await?;
    client
        .execute(
            "INSERT INTO group_games (chat_id, game, message_id) VALUES ($1, $2, $3) \
             ON CONFLICT (chat_id, game) DO UPDATE SET message_id = EXCLUDED.message_id, posted_at = now()",
            &[&chat_id, &game, &message_id],
        )
        .await?;
    Ok(())
}

pub async fn posted_games(pool: &Db, chat_id: i64) -> Result<Vec<PostedGame>, Box<dyn std::error::Error + Send + Sync>> {
    let client = pool.get().await?;
    let rows = client
        .query(
            "SELECT game, message_id FROM group_games WHERE chat_id = $1 ORDER BY posted_at DESC",
            &[&chat_id],
        )
        .await?;
    Ok(rows
        .into_iter()
        .map(|r| PostedGame {
            game: r.get("game"),
            message_id: r.get("message_id"),
        })
        .collect())
}
