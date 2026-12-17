use regex::Regex;
use serde_json::{Value, json};
use std::sync::OnceLock;

use crate::config::Config;

fn payload_re() -> &'static Regex {
    static RE: OnceLock<Regex> = OnceLock::new();
    RE.get_or_init(|| Regex::new(r"^[rilg]_[A-Za-z0-9_-]{8,40}$").unwrap())
}

pub fn is_bridge_payload(payload: &str) -> bool {
    payload_re().is_match(payload)
}

/// The start of `value` within `units` UTF-16 code units, which is how the server measures length.
pub fn cut_utf16(value: &str, units: usize) -> String {
    let mut out = String::new();
    let mut used: usize = 0;
    for ch in value.chars() {
        let u = ch.len_utf16();
        if used + u > units {
            break;
        }
        out.push(ch);
        used += u;
    }
    out
}

async fn post(cfg: &Config, client: &reqwest::Client, path: &str, data: Value) -> Option<Value> {
    if cfg.bridge_secret.is_empty() {
        tracing::warn!("TELEGRAM_BRIDGE_SECRET is not set; cannot call {path}");
        return None;
    }
    let url = format!("{}{}", cfg.words_api_url.trim_end_matches('/'), path);
    let res = client
        .post(&url)
        .header("Authorization", format!("Bearer {}", cfg.bridge_secret))
        .json(&data)
        .send()
        .await;
    let resp = match res {
        Ok(r) => r,
        Err(e) => {
            tracing::warn!("Calling {path} failed: {e}");
            return None;
        }
    };
    let status = resp.status();
    let body: Value = match resp.json().await {
        Ok(v) => v,
        Err(e) => {
            tracing::warn!("Calling {path} failed to parse JSON: {e}");
            return None;
        }
    };
    if status.is_success() && body.is_object() {
        Some(body)
    } else {
        None
    }
}

pub async fn forward_start(
    cfg: &Config,
    client: &reqwest::Client,
    payload: &str,
    user_id: i64,
    chat_id: i64,
) -> Option<String> {
    let body = post(
        cfg,
        client,
        "/api/telegram/start",
        json!({"payload": payload, "userId": user_id, "chatId": chat_id}),
    )
    .await?;
    body.get("result")
        .and_then(|v| v.as_str())
        .map(|s| s.to_string())
}

pub async fn open_game(
    cfg: &Config,
    client: &reqwest::Client,
    game: &str,
    user_id: i64,
    first_name: &str,
    chat_id: Option<i64>,
    message_id: Option<i64>,
    inline_message_id: Option<&str>,
) -> Option<String> {
    let mut data = json!({
        "game": game,
        "userId": user_id,
        "firstName": cut_utf16(first_name, 64),
    });
    if let Some(imid) = inline_message_id {
        data["inlineMessageId"] = json!(imid);
    } else {
        if let Some(cid) = chat_id {
            data["chatId"] = json!(cid);
        }
        if let Some(mid) = message_id {
            data["messageId"] = json!(mid);
        }
    }
    let body = post(cfg, client, "/api/telegram/game", data).await?;
    let url = body.get("url").and_then(|v| v.as_str())?;
    Some(url.to_string())
}

pub async fn check_purchase(
    cfg: &Config,
    client: &reqwest::Client,
    payload: &str,
    currency: &str,
    amount: i64,
    user_id: i64,
) -> Option<String> {
    let body = post(
        cfg,
        client,
        "/api/telegram/purchase",
        json!({"action": "check", "payload": payload, "currency": currency, "amount": amount, "userId": user_id}),
    )
    .await;
    match body {
        Some(v) => v
            .get("problem")
            .and_then(|p| p.as_str())
            .map(|s| s.to_string()),
        None => Some("unreachable".to_string()),
    }
}

pub async fn record_purchase(
    cfg: &Config,
    client: &reqwest::Client,
    payload: &str,
    currency: &str,
    amount: i64,
    user_id: i64,
    charge_id: &str,
    subscription_expiration: Option<i64>,
) -> bool {
    let body = post(
        cfg,
        client,
        "/api/telegram/purchase",
        json!({
            "action": "paid",
            "payload": payload,
            "currency": currency,
            "amount": amount,
            "userId": user_id,
            "chargeId": charge_id,
            "subscriptionExpiration": subscription_expiration,
        }),
    )
    .await;
    match body {
        Some(v) => {
            v.get("problem").is_none() || v.get("problem").map(|p| p.is_null()).unwrap_or(false)
        }
        None => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn bridge_payloads() {
        assert!(is_bridge_payload("l_abcdefgh1234"));
        assert!(is_bridge_payload("r_abcdefgh1234"));
        assert!(is_bridge_payload("i_abcdefgh1234"));
        assert!(!is_bridge_payload("donate"));
        assert!(!is_bridge_payload("l_short"));
    }

    #[test]
    fn cut_utf16_works() {
        assert_eq!(cut_utf16("hello", 3), "hel");
        // emoji are 2 UTF-16 code units
        assert_eq!(cut_utf16("a😀b", 2), "a");
        assert_eq!(cut_utf16("a😀b", 3), "a😀");
    }
}
