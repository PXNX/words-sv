mod bot_profile;
mod bridge;
mod config;
mod donations;
mod games;
mod handlers;
mod store;
mod texts;
mod tg;
mod version;

#[cfg(test)]
mod e2e_tests;

use serde_json::{Value, json};
use std::time::Duration;
use tracing_subscriber::EnvFilter;

use crate::config::Config;
use crate::handlers::AppState;
use crate::tg::BotApi;

fn init_logging(_container: bool) {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info"));
    tracing_subscriber::fmt()
        .with_env_filter(filter)
        .with_target(false)
        .init();
}

async fn post_init(bot: &BotApi, cfg: &Config, db: &store::Db) {
    // delete webhook so polling works
    let _ = bot
        .call("deleteWebhook", &json!({"drop_pending_updates": false}))
        .await;

    let commands_de = json!([
        {"command": "start", "description": "WordCircle öffnen"},
        {"command": "spenden", "description": "Freiwillig mit Stars unterstützen"},
        {"command": "paysupport", "description": "Hilfe zu Zahlungen"},
        {"command": "bedingungen", "description": "Nutzungs- und Spendenbedingungen"},
        {"command": "datenschutz", "description": "Datenschutzerklärung"},
        {"command": "impressum", "description": "Impressum"},
        {"command": "version", "description": "App-Version und Neuigkeiten"}
    ]);
    let commands_en = json!([
        {"command": "start", "description": "Open WordCircle"},
        {"command": "donate", "description": "Support us with Stars"},
        {"command": "paysupport", "description": "Payment support"},
        {"command": "terms", "description": "Terms of use and donation"},
        {"command": "privacy", "description": "Privacy policy"},
        {"command": "impressum", "description": "Legal notice"},
        {"command": "version", "description": "App version and what's new"}
    ]);
    let group_commands_de = json!([
        {"command": "games", "description": "WordCircle-Spiel in die Gruppe posten"},
        {"command": "top", "description": "Bestenliste der Gruppe"}
    ]);
    let group_commands_en = json!([
        {"command": "games", "description": "Post a WordCircle game to the group"},
        {"command": "top", "description": "The group's leaderboard"}
    ]);

    let _ = bot
        .call(
            "setMyCommands",
            &json!({"commands": commands_en, "scope": {"type": "default"}}),
        )
        .await;
    let _ = bot
        .call(
            "setMyCommands",
            &json!({"commands": commands_de, "scope": {"type": "default"}, "language_code": "de"}),
        )
        .await;
    let _ = bot
        .call(
            "setMyCommands",
            &json!({"commands": group_commands_en, "scope": {"type": "all_group_chats"}}),
        )
        .await;
    let _ = bot.call("setMyCommands", &json!({"commands": group_commands_de, "scope": {"type": "all_group_chats"}, "language_code": "de"})).await;

    // Admin commands (extra /set_cmd)
    let mut admin_commands = commands_de.as_array().cloned().unwrap_or_default();
    admin_commands.push(
        json!({"command": "set_cmd", "description": "Profilbild, Name und Beschreibung setzen"}),
    );
    for admin_id in &cfg.admins {
        let res = bot
            .call(
                "setMyCommands",
                &json!({
                    "commands": admin_commands,
                    "scope": {"type": "chat", "chat_id": admin_id}
                }),
            )
            .await;
        if let Err(e) = res {
            tracing::warn!("[main] Could not set command menu for admin {admin_id}: {e}");
        }
    }

    let _ = bot.call("setChatMenuButton", &json!({
        "menu_button": {"type": "web_app", "text": "WordCircle", "web_app": {"url": cfg.words_url}}
    })).await;

    tracing::info!("[main] Commands and menu button set");
    let _ = db; // used during construction
}

async fn poll(state: AppState) {
    let mut offset: i64 = 0;
    let mut backoff: u64 = 1;
    tracing::info!("polling");
    loop {
        let url = format!(
            "{}/getUpdates?offset={}&timeout=25&allowed_updates=%5B%22message%22%2C%22callback_query%22%2C%22inline_query%22%2C%22pre_checkout_query%22%5D",
            state.bot.api, offset
        );
        let resp = state.bot.client.get(&url).send().await;
        match resp {
            Ok(r) => {
                let body: Result<Value, _> = r.json().await;
                match body {
                    Ok(v) => {
                        let updates = v
                            .get("result")
                            .and_then(|x| x.as_array())
                            .cloned()
                            .unwrap_or_default();
                        if v.get("ok").and_then(|x| x.as_bool()).unwrap_or(false) {
                            backoff = 1;
                            for update in updates {
                                if let Some(id) = update.get("update_id").and_then(|x| x.as_i64()) {
                                    offset = offset.max(id + 1);
                                }
                                state.handle_update(&update).await;
                            }
                        } else {
                            tracing::warn!(response = %v, retry_in_s = backoff, "getUpdates returned error");
                            tokio::time::sleep(Duration::from_secs(backoff)).await;
                            backoff = (backoff * 2).min(60);
                        }
                    }
                    Err(e) => {
                        tracing::warn!(error = %e, retry_in_s = backoff, "getUpdates JSON parse failed");
                        tokio::time::sleep(Duration::from_secs(backoff)).await;
                        backoff = (backoff * 2).min(60);
                    }
                }
            }
            Err(e) => {
                tracing::warn!(error = %e, retry_in_s = backoff, "getUpdates failed");
                tokio::time::sleep(Duration::from_secs(backoff)).await;
                backoff = (backoff * 2).min(60);
            }
        }
    }
}

#[tokio::main]
async fn main() {
    dotenvy::dotenv().ok();
    let cfg = Config::from_env();
    init_logging(cfg.container);

    if cfg.database_url.is_empty() {
        eprintln!("DATABASE_URL is not set");
        std::process::exit(1);
    }
    if cfg.token.is_empty() {
        eprintln!("TELEGRAM is not set");
        std::process::exit(1);
    }

    let bot = BotApi::new(&cfg.token).expect("failed to create bot client");
    let db = store::connect(&cfg.database_url)
        .await
        .expect("failed to connect to database");

    post_init(&bot, &cfg, &db).await;

    let state = AppState::new(cfg, bot, db);

    tokio::select! {
        _ = poll(state) => {}
        _ = tokio::signal::ctrl_c() => {
            tracing::info!("shutdown");
        }
    }
}
