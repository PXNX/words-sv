use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde_json::{Value, json};

use crate::bot_profile;
use crate::bridge;
use crate::config::Config;
use crate::donations::{self, CUSTOM_MAX, CUSTOM_MIN, TIERS};
use crate::games::{self, GAMES, TOP_LIMIT};
use crate::store::{self, Db};
use crate::texts::{self, TextArgs};
use crate::tg::BotApi;
use crate::version;

pub struct AppState {
    pub cfg: Config,
    pub bot: BotApi,
    pub db: Db,
    pub http: reqwest::Client,
    pub missing_games: Mutex<HashMap<String, Instant>>,
    pub app_version: Option<String>,
}

impl AppState {
    pub fn new(cfg: Config, bot: BotApi, db: Db) -> Self {
        let http = reqwest::Client::builder()
            .timeout(Duration::from_secs(10))
            .build()
            .expect("http client");
        Self {
            cfg,
            bot,
            db,
            http,
            missing_games: Mutex::new(HashMap::new()),
            app_version: version::app_version(),
        }
    }

    fn lang_of_update(&self, update: &Value) -> &'static str {
        let code = update
            .pointer("/message/from/language_code")
            .or_else(|| update.pointer("/callback_query/from/language_code"))
            .or_else(|| update.pointer("/inline_query/from/language_code"))
            .or_else(|| update.pointer("/pre_checkout_query/from/language_code"))
            .and_then(|v| v.as_str());
        texts::lang_of(code)
    }
}

fn get_i64(v: &Value, ptr: &str) -> Option<i64> {
    v.pointer(ptr).and_then(|x| x.as_i64())
}
fn get_str<'a>(v: &'a Value, ptr: &str) -> Option<&'a str> {
    v.pointer(ptr).and_then(|x| x.as_str())
}

fn is_group_chat(chat_type: Option<&str>) -> bool {
    matches!(chat_type, Some("group") | Some("supergroup"))
}

fn app_button(label: &str, url: &str, is_private: bool) -> Value {
    if is_private {
        json!({"text": label, "web_app": {"url": url}})
    } else {
        json!({"text": label, "url": url})
    }
}

fn mention_html(user_id: i64, name: &str) -> String {
    // minimal HTML escaping for name
    let safe: String = name
        .chars()
        .map(|c| match c {
            '&' => "&amp;".to_string(),
            '<' => "&lt;".to_string(),
            '>' => "&gt;".to_string(),
            '"' => "&quot;".to_string(),
            _ => c.to_string(),
        })
        .collect();
    format!("<a href=\"tg://user?id={user_id}\">{safe}</a>")
}

fn full_name(user: &Value) -> String {
    let first = user
        .get("first_name")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    let last = user.get("last_name").and_then(|v| v.as_str());
    match last {
        Some(l) if !l.is_empty() => format!("{first} {l}"),
        _ => first.to_string(),
    }
}

const MISSING_RETRY_SECONDS: u64 = 600;

impl AppState {
    fn is_missing_cached(&self, game_id: &str) -> bool {
        let mut map = self.missing_games.lock().unwrap();
        let now = Instant::now();
        map.retain(|_, at| now.duration_since(*at) < Duration::from_secs(MISSING_RETRY_SECONDS));
        map.contains_key(game_id)
    }
    fn mark_missing(&self, game_id: &str) {
        let mut map = self.missing_games.lock().unwrap();
        map.insert(game_id.to_string(), Instant::now());
    }

    async fn send(&self, chat_id: i64, text: &str, markup: Option<Value>) {
        let _ = self.bot.send_message(chat_id, text, markup).await;
    }

    fn open_app_markup(&self, lang: &str, is_private: bool) -> Value {
        let rows = vec![vec![app_button(
            &texts::t(&self.cfg, lang, "open_app", TextArgs::default()),
            &self.cfg.words_url,
            is_private,
        )]];
        json!({"inline_keyboard": rows})
    }

    pub async fn handle_update(&self, update: &Value) {
        // pre_checkout_query
        if let Some(q) = update.get("pre_checkout_query") {
            self.handle_pre_checkout(q).await;
            return;
        }
        // callback_query
        if let Some(q) = update.get("callback_query") {
            self.handle_callback_query(update, q).await;
            return;
        }
        // inline_query
        if let Some(q) = update.get("inline_query") {
            self.handle_inline_query(q).await;
            return;
        }
        // message
        if let Some(msg) = update.get("message") {
            self.handle_message(update, msg).await;
            return;
        }
    }

    async fn handle_message(&self, update: &Value, msg: &Value) {
        // successful payment
        if let Some(payment) = msg.get("successful_payment") {
            self.handle_successful_payment(update, msg, payment).await;
            return;
        }

        let text = msg.get("text").and_then(|v| v.as_str()).unwrap_or("");
        if text.is_empty() {
            return;
        }
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let chat_type = get_str(msg, "/chat/type");
        let is_private = chat_type == Some("private");
        let lang = self.lang_of_update(update);
        let from_id = get_i64(msg, "/from/id").unwrap_or(chat_id);

        // Parse command (may be /cmd@BotName)
        let mut parts = text.trim().splitn(2, char::is_whitespace);
        let cmd_token = parts.next().unwrap_or("");
        let args_str = parts.next().unwrap_or("").trim();
        let cmd = cmd_token.split('@').next().unwrap_or(cmd_token);

        match cmd {
            "/start" => {
                self.cmd_start(update, msg, lang, is_private, args_str)
                    .await
            }
            "/donate" | "/spenden" => self.cmd_donate(msg, lang, args_str).await,
            "/paysupport" => {
                self.send(
                    chat_id,
                    &texts::t(&self.cfg, lang, "paysupport", TextArgs::default()),
                    None,
                )
                .await;
            }
            "/bedingungen" | "/terms" => {
                self.send(
                    chat_id,
                    &texts::t(&self.cfg, lang, "legal_terms", TextArgs::default()),
                    None,
                )
                .await;
            }
            "/datenschutz" | "/privacy" => {
                self.send(
                    chat_id,
                    &texts::t(&self.cfg, lang, "legal_privacy", TextArgs::default()),
                    None,
                )
                .await;
            }
            "/impressum" | "/imprint" => {
                self.send(
                    chat_id,
                    &texts::t(&self.cfg, lang, "legal_imprint", TextArgs::default()),
                    None,
                )
                .await;
            }
            "/version" => self.cmd_version(chat_id, lang).await,
            "/set_cmd" => {
                if self.cfg.admins.contains(&from_id) {
                    let errors = bot_profile::apply_profile(&self.bot, &self.cfg).await;
                    if errors.is_empty() {
                        let msg = format!(
                            "✅ Profilbild, Name („{}“), Beschreibung und Info aktualisiert!",
                            bot_profile::BOT_DISPLAY_NAME
                        );
                        let _ = self
                            .bot
                            .call("sendMessage", &json!({"chat_id": chat_id, "text": msg}))
                            .await;
                        tracing::info!("[setup] Bot profile updated");
                    } else {
                        let msg = format!(
                            "⚠️ Nicht alles konnte gesetzt werden:\n{}",
                            errors.join("\n")
                        );
                        let _ = self
                            .bot
                            .call("sendMessage", &json!({"chat_id": chat_id, "text": msg}))
                            .await;
                    }
                }
            }
            "/games" | "/game" | "/spiele" | "/spiel" => {
                self.cmd_games(msg, lang, args_str).await;
            }
            "/top" | "/leaderboard" | "/bestenliste" => {
                self.cmd_top(msg, lang, args_str).await;
            }
            "/scribble" | "/zeichnen" | "/draw" => {
                self.cmd_scribble(update, msg, lang).await;
            }
            _ => {}
        }
    }

    async fn cmd_start(
        &self,
        update: &Value,
        msg: &Value,
        lang: &str,
        is_private: bool,
        args_str: &str,
    ) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let arg = args_str.split_whitespace().next().unwrap_or("");
        if arg == "donate" {
            self.cmd_donate(msg, lang, "").await;
            return;
        }
        if arg == "scribble" {
            self.cmd_scribble(update, msg, lang).await;
            return;
        }
        if bridge::is_bridge_payload(arg) {
            let user_id = get_i64(msg, "/from/id").unwrap_or(0);
            let result = bridge::forward_start(&self.cfg, &self.http, arg, user_id, chat_id).await;
            let key = match result.as_deref() {
                Some("reminders_on") => "bridge_reminders_on",
                Some("signed_in") => "bridge_signed_in",
                Some("expired") => "bridge_expired",
                Some("invited") => "bridge_invited",
                Some("known") => "bridge_known",
                Some("own_invite") => "bridge_own_invite",
                Some("gifted") => "bridge_gifted",
                Some("gift_used") => "bridge_gift_used",
                Some("own_gift") => "bridge_own_gift",
                Some("unknown") => "bridge_unknown",
                _ => "bridge_failed",
            };
            let text = texts::t(&self.cfg, lang, key, TextArgs::default());
            let markup = self.open_app_markup(lang, is_private);
            self.send(chat_id, &text, Some(markup)).await;
            return;
        }

        let markup = self.open_app_markup(lang, is_private);
        let text = texts::t(&self.cfg, lang, "start", TextArgs::default());
        let _ = self
            .bot
            .call(
                "sendMessage",
                &json!({
                    "chat_id": chat_id,
                    "text": text,
                    "parse_mode": "HTML",
                    "disable_web_page_preview": true,
                    "reply_markup": markup,
                }),
            )
            .await;
    }

    async fn cmd_donate(&self, msg: &Value, lang: &str, args_str: &str) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let user_id = get_i64(msg, "/from/id").unwrap_or(0);
        let arg = args_str.split_whitespace().next().unwrap_or("");

        if !arg.is_empty() && arg != "donate" {
            let amount: i64 = arg.parse().unwrap_or(0);
            if !donations::valid_amount(amount) {
                let text = texts::t(
                    &self.cfg,
                    lang,
                    "donate_custom_range",
                    TextArgs {
                        min: Some(CUSTOM_MIN),
                        max: Some(CUSTOM_MAX),
                        ..Default::default()
                    },
                );
                self.send(chat_id, &text, None).await;
                return;
            }
            self.send_invoice(chat_id, user_id, lang, amount).await;
            return;
        }

        let buttons: Vec<Value> = TIERS
            .iter()
            .map(|a| json!({"text": texts::t(&self.cfg, lang, "tier", TextArgs { amount: Some(*a), ..Default::default() }), "callback_data": format!("donate:{a}")}))
            .collect();
        let mut keyboard: Vec<Vec<Value>> = vec![buttons[..3].to_vec(), buttons[3..].to_vec()];
        keyboard.last_mut().unwrap().push(json!({"text": texts::t(&self.cfg, lang, "tier_custom", TextArgs { min: Some(CUSTOM_MIN), ..Default::default() }), "callback_data": "donate:custom"}));
        let text = texts::t(&self.cfg, lang, "donate", TextArgs::default());
        let _ = self
            .bot
            .call(
                "sendMessage",
                &json!({
                    "chat_id": chat_id,
                    "text": text,
                    "parse_mode": "HTML",
                    "disable_web_page_preview": true,
                    "reply_markup": {"inline_keyboard": keyboard},
                }),
            )
            .await;
    }

    async fn send_invoice(&self, chat_id: i64, user_id: i64, lang: &str, amount: i64) {
        let payload = match donations::build_payload(amount, user_id) {
            Ok(p) => p,
            Err(_) => return,
        };
        let title = texts::t(&self.cfg, lang, "invoice_title", TextArgs::default());
        let description = texts::t(
            &self.cfg,
            lang,
            "invoice_description",
            TextArgs {
                amount: Some(amount),
                ..Default::default()
            },
        );
        let label = texts::t(&self.cfg, lang, "invoice_label", TextArgs::default());
        let _ = self
            .bot
            .call(
                "sendInvoice",
                &json!({
                    "chat_id": chat_id,
                    "title": title,
                    "description": description,
                    "payload": payload,
                    "provider_token": "",
                    "currency": donations::CURRENCY,
                    "prices": [{"label": label, "amount": amount}],
                }),
            )
            .await;
    }

    async fn handle_callback_query(&self, update: &Value, q: &Value) {
        let query_id = get_str(q, "/id").unwrap_or("");
        let from_id = get_i64(q, "/from/id").unwrap_or(0);
        let lang = self.lang_of_update(update);

        // Game play callback (has game_short_name)
        if let Some(game_short_name) = q.get("game_short_name").and_then(|v| v.as_str()) {
            let message = q.get("message");
            let chat_id = message.and_then(|m| get_i64(m, "/chat/id"));
            let message_id = message.and_then(|m| get_i64(m, "/message_id"));
            let inline_message_id = q.get("inline_message_id").and_then(|v| v.as_str());
            let first_name = q
                .pointer("/from/first_name")
                .and_then(|v| v.as_str())
                .unwrap_or("");
            let url = bridge::open_game(
                &self.cfg,
                &self.http,
                game_short_name,
                from_id,
                first_name,
                chat_id,
                message_id,
                inline_message_id,
            )
            .await;
            if let Some(url) = url {
                let _ = self
                    .bot
                    .call(
                        "answerCallbackQuery",
                        &json!({"callback_query_id": query_id, "url": url}),
                    )
                    .await;
            } else {
                let _ = self.bot.call("answerCallbackQuery", &json!({"callback_query_id": query_id, "text": texts::t(&self.cfg, lang, "games_unavailable", TextArgs::default()), "show_alert": true})).await;
            }
            return;
        }

        let data = q.get("data").and_then(|v| v.as_str()).unwrap_or("");
        if let Some(rest) = data.strip_prefix("donate:") {
            let _ = self
                .bot
                .call(
                    "answerCallbackQuery",
                    &json!({"callback_query_id": query_id}),
                )
                .await;
            if rest == "custom" {
                let chat_id = get_i64(q, "/message/chat/id").unwrap_or(from_id);
                let text = texts::t(
                    &self.cfg,
                    lang,
                    "donate_custom",
                    TextArgs {
                        min: Some(CUSTOM_MIN),
                        max: Some(CUSTOM_MAX),
                        ..Default::default()
                    },
                );
                self.send(chat_id, &text, None).await;
                return;
            }
            let amount: i64 = rest.parse().unwrap_or(0);
            if !TIERS.contains(&amount) {
                return;
            }
            let chat_id = get_i64(q, "/message/chat/id").unwrap_or(from_id);
            self.send_invoice(chat_id, from_id, lang, amount).await;
            return;
        }

        // unknown callback
        let _ = self
            .bot
            .call(
                "answerCallbackQuery",
                &json!({"callback_query_id": query_id}),
            )
            .await;
    }

    async fn handle_pre_checkout(&self, q: &Value) {
        let query_id = get_str(q, "/id").unwrap_or("");
        let payload = get_str(q, "/invoice_payload").unwrap_or("");
        let currency = get_str(q, "/currency").unwrap_or("");
        let total_amount = get_i64(q, "/total_amount").unwrap_or(0);
        let from_id = get_i64(q, "/from/id").unwrap_or(0);
        let lang = texts::lang_of(get_str(q, "/from/language_code"));

        if payload.starts_with("shop:") {
            let problem = bridge::check_purchase(
                &self.cfg,
                &self.http,
                payload,
                currency,
                total_amount,
                from_id,
            )
            .await;
            if problem.is_some() {
                tracing::warn!(
                    "Rejected store checkout from {from_id}: {:?} ({payload})",
                    problem
                );
                let _ = self.bot.call("answerPreCheckoutQuery", &json!({
                    "pre_checkout_query_id": query_id,
                    "ok": false,
                    "error_message": texts::t(&self.cfg, lang, "checkout_error_store", TextArgs::default()),
                })).await;
            } else {
                let _ = self
                    .bot
                    .call(
                        "answerPreCheckoutQuery",
                        &json!({"pre_checkout_query_id": query_id, "ok": true}),
                    )
                    .await;
            }
            return;
        }

        let reason = donations::check_checkout(payload, currency, total_amount, from_id);
        if let Some(reason) = reason {
            tracing::warn!("Rejected checkout from {from_id}: {reason} ({payload})");
            let _ = self.bot.call("answerPreCheckoutQuery", &json!({
                "pre_checkout_query_id": query_id,
                "ok": false,
                "error_message": texts::t(&self.cfg, lang, "checkout_error", TextArgs::default()),
            })).await;
            return;
        }
        let _ = self
            .bot
            .call(
                "answerPreCheckoutQuery",
                &json!({"pre_checkout_query_id": query_id, "ok": true}),
            )
            .await;
    }

    async fn handle_successful_payment(&self, update: &Value, msg: &Value, payment: &Value) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let lang = self.lang_of_update(update);
        let user = msg.get("from").cloned().unwrap_or_else(|| json!({}));
        let user_id = user.get("id").and_then(|v| v.as_i64()).unwrap_or(0);
        let payload = payment
            .get("invoice_payload")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        let currency = payment
            .get("currency")
            .and_then(|v| v.as_str())
            .unwrap_or("");
        let total_amount = payment
            .get("total_amount")
            .and_then(|v| v.as_i64())
            .unwrap_or(0);
        let charge_id = payment
            .get("telegram_payment_charge_id")
            .and_then(|v| v.as_str())
            .unwrap_or("");

        if payload.starts_with("shop:") {
            let expiration = payment
                .get("subscription_expiration_date")
                .and_then(|v| v.as_i64());
            let stored = bridge::record_purchase(
                &self.cfg,
                &self.http,
                payload,
                currency,
                total_amount,
                user_id,
                charge_id,
                expiration,
            )
            .await;
            if !stored {
                tracing::error!(
                    "Store payment {charge_id} by {user_id} for {payload} not recorded"
                );
            }
            let key = if stored {
                "store_thanks"
            } else {
                "store_pending"
            };
            self.send(
                chat_id,
                &texts::t(&self.cfg, lang, key, TextArgs::default()),
                None,
            )
            .await;
            return;
        }

        let donation = donations::parse_payload(payload);
        let amount = donation.map(|d| d.amount).unwrap_or(total_amount);
        let stored = match store::record_donation(&self.db, charge_id, user_id, amount).await {
            Ok(v) => v,
            Err(e) => {
                tracing::error!("Failed to record donation {charge_id}: {e}");
                false
            }
        };
        if !stored {
            return;
        }
        self.send(
            chat_id,
            &texts::t(
                &self.cfg,
                lang,
                "thanks",
                TextArgs {
                    amount: Some(amount),
                    ..Default::default()
                },
            ),
            None,
        )
        .await;

        let name = full_name(&user);
        let mention = mention_html(user_id, &name);
        let admin_msg = format!("💛 Spende: {amount} ⭐ von {mention} (ID {user_id})");
        for admin in &self.cfg.admins {
            let res = self
                .bot
                .call(
                    "sendMessage",
                    &json!({
                        "chat_id": admin,
                        "text": admin_msg,
                        "parse_mode": "HTML",
                    }),
                )
                .await;
            if let Err(e) = res {
                tracing::warn!("Could not notify admin {admin}: {e}");
            }
        }
    }

    async fn cmd_version(&self, chat_id: i64, lang: &str) {
        match &self.app_version {
            None => {
                self.send(
                    chat_id,
                    &texts::t(&self.cfg, lang, "version_unknown", TextArgs::default()),
                    None,
                )
                .await;
            }
            Some(ver) => {
                let changelog = format!(
                    "{}/changelog#v{ver}",
                    self.cfg.words_url.trim_end_matches('/')
                );
                let text = texts::t(
                    &self.cfg,
                    lang,
                    "version",
                    TextArgs {
                        version: Some(ver),
                        changelog: Some(&changelog),
                        ..Default::default()
                    },
                );
                let _ = self
                    .bot
                    .call(
                        "sendMessage",
                        &json!({
                            "chat_id": chat_id,
                            "text": text,
                            "parse_mode": "HTML",
                            "disable_web_page_preview": true,
                        }),
                    )
                    .await;
            }
        }
    }
}

fn is_not_registered_error(resp: &Value) -> bool {
    let desc = resp
        .get("description")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_lowercase();
    desc.contains("game_invalid")
        || desc.contains("game short name")
        || desc.contains("game_shortname")
}

impl AppState {
    async fn post_game(&self, chat_id: i64, game_id: &str) -> bool {
        let resp = match self
            .bot
            .call(
                "sendGame",
                &json!({"chat_id": chat_id, "game_short_name": game_id}),
            )
            .await
        {
            Ok(v) => v,
            Err(e) => {
                tracing::error!("sendGame failed for {game_id}: {e}");
                return false;
            }
        };
        let ok = resp.get("ok").and_then(|v| v.as_bool()).unwrap_or(false);
        if !ok {
            if is_not_registered_error(&resp) {
                tracing::error!("Game {game_id:?} is not registered with @BotFather (/newgame)");
                self.mark_missing(game_id);
                return false;
            }
            tracing::error!("sendGame error for {game_id}: {}", resp);
            return false;
        }
        let message_id = resp.pointer("/result/message_id").and_then(|v| v.as_i64());
        if let Some(mid) = message_id {
            if let Err(e) = store::remember_game(&self.db, chat_id, game_id, mid).await {
                tracing::warn!("Failed to remember game {game_id} in {chat_id}: {e}");
            }
        }
        true
    }

    async fn cmd_games(&self, msg: &Value, lang: &str, args_str: &str) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let chat_type = get_str(msg, "/chat/type");
        if !is_group_chat(chat_type) {
            let text = texts::t(&self.cfg, lang, "games_only_groups", TextArgs::default());
            let button = json!({"text": texts::t(&self.cfg, lang, "games_pick_group", TextArgs::default()), "switch_inline_query": ""});
            let _ = self
                .bot
                .call(
                    "sendMessage",
                    &json!({
                        "chat_id": chat_id,
                        "text": text,
                        "reply_markup": {"inline_keyboard": [[button]]}
                    }),
                )
                .await;
            return;
        }
        let arg = args_str.split_whitespace().next().unwrap_or("");
        if !arg.is_empty() {
            if let Some(g) = games::find_game(arg) {
                self.post_game(chat_id, g.id).await;
            }
            // unknown game arg: python just did nothing special (found None -> [game] would be [None]? no, it did: game = find_game(...); for entry in [game] if game else GAMES)
            // so unknown arg means post nothing
            return;
        }
        for g in GAMES {
            self.post_game(chat_id, g.id).await;
        }
    }

    async fn cmd_scribble(&self, _update: &Value, msg: &Value, lang: &str) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let chat_type = get_str(msg, "/chat/type");
        if !is_group_chat(chat_type) {
            self.send(
                chat_id,
                &texts::t(&self.cfg, lang, "games_only_groups", TextArgs::default()),
                None,
            )
            .await;
            return;
        }
        self.post_game(chat_id, "scribble").await;
    }

    async fn cmd_top(&self, msg: &Value, lang: &str, args_str: &str) {
        let chat_id = get_i64(msg, "/chat/id").unwrap_or(0);
        let chat_type = get_str(msg, "/chat/type");
        if !is_group_chat(chat_type) {
            self.send(
                chat_id,
                &texts::t(&self.cfg, lang, "games_only_groups", TextArgs::default()),
                None,
            )
            .await;
            return;
        }
        let arg = args_str.split_whitespace().next().unwrap_or("");
        let wanted = if arg.is_empty() {
            None
        } else {
            games::find_game(arg)
        };

        let posted = match store::posted_games(&self.db, chat_id).await {
            Ok(v) => v,
            Err(e) => {
                tracing::warn!("Failed to load posted games for {chat_id}: {e}");
                Vec::new()
            }
        };

        let from_id = get_i64(msg, "/from/id").unwrap_or(0);
        let mut boards: Vec<String> = Vec::new();
        for p in posted {
            if let Some(w) = wanted {
                if p.game != w.id {
                    continue;
                }
            }
            let resp = self
                .bot
                .call(
                    "getGameHighScores",
                    &json!({
                        "user_id": from_id,
                        "chat_id": chat_id,
                        "message_id": p.message_id,
                    }),
                )
                .await;
            let resp = match resp {
                Ok(v) => v,
                Err(e) => {
                    tracing::info!("No scoreboard for {} in {}: {e}", p.game, chat_id);
                    continue;
                }
            };
            if !resp.get("ok").and_then(|v| v.as_bool()).unwrap_or(false) {
                tracing::info!("No scoreboard for {} in {}: {}", p.game, chat_id, resp);
                continue;
            }
            let scores_val = resp
                .get("result")
                .and_then(|v| v.as_array())
                .cloned()
                .unwrap_or_default();
            if scores_val.is_empty() {
                continue;
            }
            let mut entries: Vec<games::ScoreEntry> = Vec::new();
            for s in scores_val {
                let position = s.get("position").and_then(|v| v.as_i64()).unwrap_or(0);
                let score = s.get("score").and_then(|v| v.as_i64()).unwrap_or(0);
                let first_name = s
                    .pointer("/user/first_name")
                    .and_then(|v| v.as_str())
                    .unwrap_or("–")
                    .to_string();
                entries.push(games::ScoreEntry {
                    position,
                    first_name,
                    score,
                });
            }
            boards.push(games::format_top(
                &games::game_name(&p.game, lang),
                &entries,
                TOP_LIMIT,
            ));
        }

        let text = if boards.is_empty() {
            texts::t(&self.cfg, lang, "games_no_scores", TextArgs::default())
        } else {
            boards.join("\n\n")
        };
        self.send(chat_id, &text, None).await;
    }
}

fn combinations<T: Clone>(items: &[T], k: usize) -> Vec<Vec<T>> {
    fn go<T: Clone>(items: &[T], k: usize, start: usize, cur: &mut Vec<T>, out: &mut Vec<Vec<T>>) {
        if cur.len() == k {
            out.push(cur.clone());
            return;
        }
        for i in start..items.len() {
            cur.push(items[i].clone());
            go(items, k, i + 1, cur, out);
            cur.pop();
        }
    }
    let mut out = Vec::new();
    let mut cur = Vec::new();
    go(items, k, 0, &mut cur, &mut out);
    out
}

impl AppState {
    async fn handle_inline_query(&self, q: &Value) {
        let query_id = get_str(q, "/id").unwrap_or("");
        let from_lang = texts::lang_of(get_str(q, "/from/language_code"));
        let query_text = get_str(q, "/query").unwrap_or("");

        // Games whose short name Telegram rejected recently are skipped until the retry window ends.
        let candidates: Vec<String> = games::matching_games(query_text, from_lang)
            .into_iter()
            .map(|g| g.id.to_string())
            .filter(|id| !self.is_missing_cached(id))
            .collect();

        for size in (1..=candidates.len()).rev() {
            for subset in combinations(&candidates, size) {
                let results: Vec<Value> = subset
                    .iter()
                    .map(|id| json!({"type": "game", "id": id, "game_short_name": id}))
                    .collect();
                let resp = self
                    .bot
                    .call(
                        "answerInlineQuery",
                        &json!({
                            "inline_query_id": query_id,
                            "results": results,
                            "cache_time": 300,
                        }),
                    )
                    .await;
                match resp {
                    Ok(v) if v.get("ok").and_then(|x| x.as_bool()).unwrap_or(false) => {
                        // mark excluded as missing
                        for id in &candidates {
                            if !subset.contains(id) {
                                tracing::error!(
                                    "Game {id:?} is not registered with @BotFather (/newgame)"
                                );
                                self.mark_missing(id);
                            }
                        }
                        return;
                    }
                    Ok(v) => {
                        if is_not_registered_error(&v) {
                            continue;
                        }
                        // other error: stop
                        tracing::warn!("answerInlineQuery failed: {}", v);
                        return;
                    }
                    Err(e) => {
                        tracing::warn!("answerInlineQuery error: {e}");
                        return;
                    }
                }
            }
        }

        // nothing worked (or no candidates)
        let _ = self
            .bot
            .call(
                "answerInlineQuery",
                &json!({
                    "inline_query_id": query_id,
                    "results": [],
                    "cache_time": 60,
                }),
            )
            .await;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn combinations_walks_subsets_in_order() {
        assert_eq!(
            combinations(&[1, 2, 3], 2),
            vec![vec![1, 2], vec![1, 3], vec![2, 3]]
        );
        assert_eq!(combinations(&[1], 0), vec![Vec::<i32>::new()]);
        assert!(combinations(&[1, 2], 3).is_empty());
    }

    #[test]
    fn mention_escapes_the_name() {
        assert_eq!(
            mention_html(7, "A<&>"),
            "<a href=\"tg://user?id=7\">A&lt;&amp;&gt;</a>"
        );
    }

    #[test]
    fn full_name_joins_the_last_name() {
        assert_eq!(full_name(&json!({"first_name": "Anna"})), "Anna");
        assert_eq!(
            full_name(&json!({"first_name": "Anna", "last_name": "Lee"})),
            "Anna Lee"
        );
        assert_eq!(
            full_name(&json!({"first_name": "Anna", "last_name": ""})),
            "Anna"
        );
    }

    #[test]
    fn group_chats_are_recognized() {
        assert!(is_group_chat(Some("group")));
        assert!(is_group_chat(Some("supergroup")));
        assert!(!is_group_chat(Some("private")));
        assert!(!is_group_chat(None));
    }

    #[test]
    fn unregistered_game_errors_are_recognized() {
        assert!(is_not_registered_error(
            &json!({"description": "GAME_INVALID"})
        ));
        assert!(is_not_registered_error(
            &json!({"description": "Bad Request: game short name is invalid"})
        ));
        assert!(!is_not_registered_error(
            &json!({"description": "Bad Request: chat not found"})
        ));
        assert!(!is_not_registered_error(&json!({})));
    }

    #[test]
    fn app_button_embeds_the_app_only_in_private_chats() {
        assert_eq!(
            app_button("open", "https://x.test", true)["web_app"]["url"],
            "https://x.test"
        );
        assert_eq!(
            app_button("open", "https://x.test", false)["url"],
            "https://x.test"
        );
        assert!(
            app_button("open", "https://x.test", false)
                .get("web_app")
                .is_none()
        );
    }
}
