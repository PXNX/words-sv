use serde_json::{Value, json};

use crate::config::Config;
use crate::tg;

pub const BOT_DISPLAY_NAME: &str = "WordCircle";

pub fn description(lang: &str) -> &'static str {
    match lang {
        "de" => {
            "WordCircle ist dein spielerisches Worttraining 🎯\n\nWortkreis, Wordle, Hangman, Geschichten, Lesen, Hören, Aussprache und Grammatik – mit einer täglichen Aufgabe, deiner Serie und Glut für Serienschutz.\n\nTippe auf Start und öffne die App. Kostenlos und ohne Werbung; freiwillig unterstützen kannst du mit Telegram Stars über /spenden."
        }
        _ => {
            "WordCircle is your playful word training 🎯\n\nWord circle, Wordle, hangman, stories, reading, listening, pronunciation and grammar – with a daily challenge, your streak and embers that forge streak freezes.\n\nPress Start and open the app. Free and ad-free; you can support it voluntarily with Telegram Stars via /donate."
        }
    }
}

pub fn short_description(lang: &str) -> &'static str {
    match lang {
        "de" => {
            "Spielerisch Wörter lernen: Wortkreis, Wordle, Geschichten und eine tägliche Aufgabe. Kostenlos, ohne Werbung."
        }
        _ => {
            "Learn words through play: word circle, Wordle, stories and a daily challenge. Free and ad-free."
        }
    }
}

pub async fn apply_profile(bot: &tg::BotApi, cfg: &Config) -> Vec<String> {
    let mut errors: Vec<String> = Vec::new();

    // Profile photo
    let photo_path = format!("{}/img/profile.jpg", cfg.res_path);
    match tokio::fs::read(&photo_path).await {
        Ok(bytes) => {
            let part = reqwest::multipart::Part::bytes(bytes)
                .file_name("profile.jpg")
                .mime_str("image/jpeg")
                .unwrap_or_else(|_| reqwest::multipart::Part::bytes(vec![]));
            let photo_json =
                serde_json::to_string(&json!({"type":"static","photo":"attach://photo"})).unwrap();
            let form = reqwest::multipart::Form::new()
                .text("photo", photo_json)
                .part("photo", part);
            let res = bot.call_multipart("setMyProfilePhoto", form).await;
            match res {
                Ok(v) if v.get("ok").and_then(Value::as_bool).unwrap_or(false) => {}
                Ok(v) => errors.push(format!("Profilbild: {}", v)),
                Err(e) => errors.push(format!("Profilbild: {e}")),
            }
        }
        Err(e) => errors.push(format!("Profilbild: {e}")),
    }

    for (lang, code) in [("en", None::<&str>), ("de", Some("de"))] {
        let mut name_body = json!({"name": BOT_DISPLAY_NAME});
        let mut desc_body = json!({"description": description(lang)});
        let mut short_body = json!({"short_description": short_description(lang)});
        if let Some(c) = code {
            name_body["language_code"] = json!(c);
            desc_body["language_code"] = json!(c);
            short_body["language_code"] = json!(c);
        }
        for (label, method, body) in [
            (format!("Name ({lang})"), "setMyName", name_body),
            (
                format!("Beschreibung ({lang})"),
                "setMyDescription",
                desc_body,
            ),
            (
                format!("Kurzbeschreibung ({lang})"),
                "setMyShortDescription",
                short_body,
            ),
        ] {
            match bot.call(method, &body).await {
                Ok(v) if v.get("ok").and_then(Value::as_bool).unwrap_or(false) => {}
                Ok(v) => errors.push(format!("{label}: {}", v)),
                Err(e) => errors.push(format!("{label}: {e}")),
            }
        }
    }

    for e in &errors {
        tracing::warn!("[setup] {e}");
    }
    errors
}
