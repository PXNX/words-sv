use crate::config::Config;

pub fn lang_of(language_code: Option<&str>) -> &'static str {
    let code = language_code.unwrap_or("").to_lowercase();
    if code.starts_with("de") { "de" } else { "en" }
}

pub struct TextArgs<'a> {
    pub amount: Option<i64>,
    pub min: Option<i64>,
    pub max: Option<i64>,
    pub version: Option<&'a str>,
    pub changelog: Option<&'a str>,
}

impl Default for TextArgs<'_> {
    fn default() -> Self {
        Self { amount: None, min: None, max: None, version: None, changelog: None }
    }
}

pub fn t(cfg: &Config, lang: &str, key: &str, args: TextArgs<'_>) -> String {
    let template = match (lang, key) {
        ("de", "start") => "👋 <b>Willkommen bei WordCircle!</b>\n\nLerne Wörter mit Spielen, Geschichten und einer täglichen Aufgabe – direkt hier in Telegram.\n\n💛 Mit /spenden kannst du die Entwicklung freiwillig mit Telegram Stars unterstützen.\n\n<a href=\"{terms}\">Bedingungen</a> · <a href=\"{privacy}\">Datenschutz</a> · <a href=\"{imprint}\">Impressum</a>",
        ("de", "open_app") => "📚 WordCircle öffnen",
        ("de", "open_donate_app") => "💛 Spenden-App öffnen",
        ("de", "donate") => "💛 <b>WordCircle unterstützen</b>\n\nWähle einen Betrag in Telegram Stars. Eine Spende ist freiwillig, du erhältst dafür keine Gegenleistung, und sie wird <b>nicht erstattet</b>. Es gelten die <a href=\"{terms}\">Spendenbedingungen</a>.",
        ("de", "tier") => "⭐ {amount}",
        ("de", "tier_custom") => "⭐ {min}+",
        ("de", "donate_custom") => "Schreib /spenden und den Betrag, zum Beispiel <code>/spenden 750</code> – ab {min} bis {max} Stars.",
        ("de", "donate_custom_range") => "Bitte einen ganzen Betrag von {min} bis {max} Stars, zum Beispiel /spenden 750.",
        ("de", "invoice_title") => "Spende an WordCircle",
        ("de", "invoice_description") => "Freiwillige Spende über {amount} Stars ohne Gegenleistung. Keine Rückerstattung. Bedingungen: {terms}",
        ("de", "invoice_label") => "Spende",
        ("de", "checkout_error") => "Diese Spende konnte nicht geprüft werden. Bitte starte sie mit /spenden neu.",
        ("de", "thanks") => "💛 Danke für deine Spende über {amount} ⭐! Du unterstützt damit die Weiterentwicklung von WordCircle.",
        ("de", "paysupport") => "🧾 <b>Hilfe zu Zahlungen</b>\n\nSpenden sind freiwillig und werden grundsätzlich <b>nicht erstattet</b> (<a href=\"{terms}\">Bedingungen</a>). Wurde wegen eines technischen Fehlers doppelt oder versehentlich gezahlt, schreib uns mit Datum und Betrag: {contact}",
        ("de", "legal_terms") => "📄 Nutzungs- und Spendenbedingungen:\n{terms}",
        ("de", "legal_privacy") => "🔒 Datenschutzerklärung:\n{privacy}",
        ("de", "legal_imprint") => "ℹ️ Impressum:\n{imprint}",
        ("de", "checkout_error_store") => "Dieser Kauf konnte nicht geprüft werden. Bitte starte ihn in WordCircle neu.",
        ("de", "store_thanks") => "💛 Danke! Dein Kauf ist freigeschaltet. Öffne WordCircle, um ihn zu sehen.",
        ("de", "store_pending") => "💛 Danke! Die Freischaltung dauert einen Moment – falls sie nicht erscheint, schreib uns über /paysupport.",
        ("de", "games_only_groups") => "Spiele mit Bestenliste gibt es in Gruppen: Füge mich einer Gruppe hinzu und schreib dort /games.",
        ("de", "games_pick_group") => "🎮 Gruppe wählen",
        ("de", "games_unavailable") => "Das Spiel lässt sich gerade nicht öffnen. Bitte gleich noch einmal versuchen.",
        ("de", "games_no_scores") => "Noch keine Punkte. Startet mit /games ein Spiel und tippt auf „Spielen“!",
        ("de", "bridge_signed_in") => "✅ Angemeldet! Dein Lernfortschritt wird jetzt in deinem Telegram-Konto gespeichert. Geh zurück zu WordCircle.",
        ("de", "bridge_reminders_on") => "🔔 Erinnerungen sind an. Ich schreibe dir, bevor deine Serie reißt.",
        ("de", "bridge_expired") => "⌛ Dieser Link ist abgelaufen. Tippe in WordCircle noch einmal auf den Knopf.",
        ("de", "bridge_invited") => "🎉 Willkommen! Deine Einladung wurde gutgeschrieben, und du bekommst 3 Tage WordCircle Pro geschenkt. Melde dich in der App mit Telegram an, dann ist Pro dort aktiv.",
        ("de", "bridge_known") => "👋 Schön, dass du wieder da bist!",
        ("de", "bridge_own_invite") => "😄 Das ist dein eigener Einladungslink – teile ihn mit Freunden.",
        ("de", "bridge_gifted") => "🎁 Dein Freund hat dir WordCircle Pro geschenkt! 30 Tage ohne unterbrochene Serie.",
        ("de", "bridge_gift_used") => "⌛ Dieses Geschenk wurde schon eingelöst.",
        ("de", "bridge_own_gift") => "😄 Das ist dein eigenes Geschenk – schick den Link einem Freund.",
        ("de", "bridge_unknown") => "🤔 Diesen Link kenne ich nicht.",
        ("de", "bridge_failed") => "⚠️ WordCircle ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.",
        ("de", "version") => "🏷️ WordCircle <b>v{version}</b>\n<a href=\"{changelog}\">Was ist neu?</a>",
        ("de", "version_unknown") => "🏷️ Die Version ist auf diesem Server nicht bekannt.",

        ("en", "start") => "👋 <b>Welcome to WordCircle!</b>\n\nLearn words with games, stories and a daily challenge – right here in Telegram.\n\n💛 With /donate you can voluntarily support development with Telegram Stars.\n\n<a href=\"{terms}\">Terms</a> · <a href=\"{privacy}\">Privacy</a> · <a href=\"{imprint}\">Legal notice</a> (German)",
        ("en", "open_app") => "📚 Open WordCircle",
        ("en", "open_donate_app") => "💛 Open donation app",
        ("en", "donate") => "💛 <b>Support WordCircle</b>\n\nPick an amount in Telegram Stars. A donation is voluntary, gives you nothing in return and is <b>not refunded</b>. The <a href=\"{terms}\">donation terms</a> (German) apply.",
        ("en", "tier") => "⭐ {amount}",
        ("en", "tier_custom") => "⭐ {min}+",
        ("en", "donate_custom") => "Send /donate with the amount, for example <code>/donate 750</code> – from {min} to {max} Stars.",
        ("en", "donate_custom_range") => "Please send a whole amount from {min} to {max} Stars, for example /donate 750.",
        ("en", "invoice_title") => "Donation to WordCircle",
        ("en", "invoice_description") => "Voluntary donation of {amount} Stars with nothing in return. No refunds. Terms: {terms}",
        ("en", "invoice_label") => "Donation",
        ("en", "checkout_error") => "This donation could not be verified. Please start it again with /donate.",
        ("en", "thanks") => "💛 Thank you for your donation of {amount} ⭐! You are helping WordCircle grow.",
        ("en", "paysupport") => "🧾 <b>Payment support</b>\n\nDonations are voluntary and are <b>not refunded</b> (<a href=\"{terms}\">terms</a>). If a technical error charged you twice or by accident, contact us with the date and amount: {contact}",
        ("en", "legal_terms") => "📄 Terms of use and donation:\n{terms}",
        ("en", "legal_privacy") => "🔒 Privacy policy:\n{privacy}",
        ("en", "legal_imprint") => "ℹ️ Legal notice:\n{imprint}",
        ("en", "checkout_error_store") => "This purchase could not be verified. Please start it again in WordCircle.",
        ("en", "store_thanks") => "💛 Thank you! Your purchase is unlocked. Open WordCircle to see it.",
        ("en", "store_pending") => "💛 Thank you! Unlocking takes a moment – if it doesn't show up, contact us via /paysupport.",
        ("en", "games_only_groups") => "Games with a leaderboard are for groups: add me to a group and send /games there.",
        ("en", "games_pick_group") => "🎮 Pick a group",
        ("en", "games_unavailable") => "The game can't be opened right now. Please try again in a moment.",
        ("en", "games_no_scores") => "No scores yet. Post a game with /games and tap “Play”!",
        ("en", "bridge_signed_in") => "✅ Signed in! Your learning progress is now saved to your Telegram account. Head back to WordCircle.",
        ("en", "bridge_reminders_on") => "🔔 Reminders are on. I'll message you before your streak breaks.",
        ("en", "bridge_expired") => "⌛ This link has expired. Tap the button in WordCircle again.",
        ("en", "bridge_invited") => "🎉 Welcome! Your invite has been counted, and you get 3 days of WordCircle Pro for free. Sign in with Telegram in the app to use it there.",
        ("en", "bridge_known") => "👋 Good to see you again!",
        ("en", "bridge_own_invite") => "😄 That's your own invite link – share it with friends.",
        ("en", "bridge_gifted") => "🎁 A friend gifted you WordCircle Pro! 30 days without a broken streak.",
        ("en", "bridge_gift_used") => "⌛ That gift has already been redeemed.",
        ("en", "bridge_own_gift") => "😄 That's your own gift – send the link to a friend.",
        ("en", "bridge_unknown") => "🤔 I don't know this link.",
        ("en", "bridge_failed") => "⚠️ WordCircle can't be reached right now. Please try again in a moment.",
        ("en", "version") => "🏷️ WordCircle <b>v{version}</b>\n<a href=\"{changelog}\">What's new?</a>",
        ("en", "version_unknown") => "🏷️ The version is not known on this server.",
        _ => return key.to_string(),
    };

    let terms = format!("{}/terms", cfg.legal_base_url);
    let privacy = format!("{}/privacy", cfg.legal_base_url);
    let imprint = format!("{}/imprint", cfg.legal_base_url);

    let mut out = template.to_string();
    out = out.replace("{terms}", &terms);
    out = out.replace("{privacy}", &privacy);
    out = out.replace("{imprint}", &imprint);
    out = out.replace("{contact}", &cfg.support_contact);
    if let Some(v) = args.amount { out = out.replace("{amount}", &v.to_string()); }
    if let Some(v) = args.min { out = out.replace("{min}", &v.to_string()); }
    if let Some(v) = args.max { out = out.replace("{max}", &v.to_string()); }
    if let Some(v) = args.version { out = out.replace("{version}", v); }
    if let Some(v) = args.changelog { out = out.replace("{changelog}", v); }
    out
}
