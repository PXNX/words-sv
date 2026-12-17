use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TextContext {
    pub legal_base_url: String,
    pub support_contact: String,
}

impl Default for TextContext {
    fn default() -> Self {
        Self {
            legal_base_url: "https://wordcircle.app".into(),
            support_contact: "support@wordcircle.app".into(),
        }
    }
}

pub fn lang_of(language_code: Option<&str>) -> &'static str {
    match language_code {
        Some(code) if code.to_lowercase().starts_with("de") => "de",
        _ => "en",
    }
}

pub fn supported_lang(lang: &str) -> &'static str {
    if lang == "de" { "de" } else { "en" }
}

fn legal(ctx: &TextContext) -> HashMap<&'static str, String> {
    HashMap::from([
        ("terms", format!("{}/terms", ctx.legal_base_url)),
        ("privacy", format!("{}/privacy", ctx.legal_base_url)),
        ("imprint", format!("{}/imprint", ctx.legal_base_url)),
    ])
}

pub fn text(
    lang: &str,
    key: &str,
    ctx: &TextContext,
    vars: &HashMap<String, String>,
) -> Option<String> {
    let lang = supported_lang(lang);
    let template = template(lang, key)?;
    let mut out = template.to_string();
    let l = legal(ctx);
    for (k, v) in &l {
        out = out.replace(&format!("{{{k}}}"), v);
    }
    out = out.replace("{contact}", &ctx.support_contact);
    for (k, v) in vars {
        out = out.replace(&format!("{{{k}}}"), v);
    }
    Some(out)
}

fn template(lang: &str, key: &str) -> Option<&'static str> {
    match (lang, key) {
        ("de", "open_app") => Some("📚 WordCircle öffnen"),
        ("en", "open_app") => Some("📚 Open WordCircle"),
        ("de", "games_only_groups") => Some(
            "Spiele mit Bestenliste gibt es in Gruppen: Füge mich einer Gruppe hinzu und schreib dort /games.",
        ),
        ("en", "games_only_groups") => Some(
            "Games with a leaderboard are for groups: add me to a group and send /games there.",
        ),
        ("de", "games_pick_group") => Some("🎮 Gruppe wählen"),
        ("en", "games_pick_group") => Some("🎮 Pick a group"),
        ("de", "games_unavailable") => {
            Some("Das Spiel lässt sich gerade nicht öffnen. Bitte gleich noch einmal versuchen.")
        }
        ("en", "games_unavailable") => {
            Some("The game can't be opened right now. Please try again in a moment.")
        }
        ("de", "games_no_scores") => {
            Some("Noch keine Punkte. Startet mit /games ein Spiel und tippt auf „Spielen“!")
        }
        ("en", "games_no_scores") => Some("No scores yet. Post a game with /games and tap “Play”!"),
        ("de", "bridge_unknown") => Some("🤔 Diesen Link kenne ich nicht."),
        ("en", "bridge_unknown") => Some("🤔 I don't know this link."),
        ("de", "bridge_failed") => {
            Some("⚠️ WordCircle ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.")
        }
        ("en", "bridge_failed") => {
            Some("⚠️ WordCircle can't be reached right now. Please try again in a moment.")
        }
        ("de", "bridge_expired") => {
            Some("⌛ Dieser Link ist abgelaufen. Tippe in WordCircle noch einmal auf den Knopf.")
        }
        ("en", "bridge_expired") => {
            Some("⌛ This link has expired. Tap the button in WordCircle again.")
        }
        ("de", "version_unknown") => Some("🏷️ Die Version ist auf diesem Server nicht bekannt."),
        ("en", "version_unknown") => Some("🏷️ The version is not known on this server."),
        ("de", "version") => {
            Some("🏷️ WordCircle <b>v{version}</b>\n<a href=\"{changelog}\">Was ist neu?</a>")
        }
        ("en", "version") => {
            Some("🏷️ WordCircle <b>v{version}</b>\n<a href=\"{changelog}\">What's new?</a>")
        }
        _ => None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lang_of_detects_german() {
        assert_eq!(lang_of(Some("de")), "de");
        assert_eq!(lang_of(Some("de-AT")), "de");
        assert_eq!(lang_of(Some("en")), "en");
        assert_eq!(lang_of(None), "en");
    }

    #[test]
    fn text_renders_variables() {
        let ctx = TextContext::default();
        let mut vars = HashMap::new();
        vars.insert("version".into(), "2.6.0".into());
        vars.insert("changelog".into(), "https://example.com".into());
        let out = text("de", "version", &ctx, &vars).unwrap();
        assert!(out.contains("v2.6.0"));
        assert!(out.contains("https://example.com"));
    }

    #[test]
    fn unknown_key_returns_none() {
        let ctx = TextContext::default();
        assert!(text("en", "nope", &ctx, &HashMap::new()).is_none());
    }

    #[test]
    fn supported_lang_falls_back_to_english() {
        assert_eq!(supported_lang("de"), "de");
        assert_eq!(supported_lang("en"), "en");
        assert_eq!(supported_lang("fr"), "en");
    }
}
