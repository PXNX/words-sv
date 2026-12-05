use std::env;

#[derive(Clone, Debug)]
pub struct Config {
    pub token: String,
    pub container: bool,
    pub admins: Vec<i64>,
    pub res_path: String,
    pub database_url: String,
    pub words_url: String,
    pub words_api_url: String,
    pub bridge_secret: String,
    pub miniapp_url: String,
    pub legal_base_url: String,
    pub support_contact: String,
}

impl Config {
    pub fn from_env() -> Self {
        let token = env::var("TELEGRAM").unwrap_or_default();
        let container = env::var("CONTAINER")
            .unwrap_or_else(|_| "False".into())
            .to_lowercase()
            == "true";
        let admins: Vec<i64> = env::var("ADMINS")
            .ok()
            .and_then(|v| serde_json::from_str(&v).ok())
            .unwrap_or_default();
        let res_path = env::var("RES_PATH").unwrap_or_else(|_| "./res".into());
        let database_url = env::var("DATABASE_URL").unwrap_or_default();
        let words_url = env::var("WORDS_URL").unwrap_or_else(|_| "https://words-sv.vercel.app".into());
        let words_api_url = env::var("WORDS_API_URL")
            .ok()
            .filter(|v| !v.is_empty())
            .unwrap_or_else(|| words_url.clone());
        let bridge_secret = env::var("TELEGRAM_BRIDGE_SECRET").unwrap_or_default();
        let miniapp_url = env::var("MINIAPP_URL").unwrap_or_default();
        let legal_base_url = env::var("LEGAL_BASE_URL")
            .unwrap_or_else(|_| words_url.clone())
            .trim_end_matches('/')
            .to_string();
        let support_contact = env::var("SUPPORT_CONTACT")
            .unwrap_or_else(|_| format!("{legal_base_url}/impressum"));
        Self {
            token,
            container,
            admins,
            res_path,
            database_url,
            words_url,
            words_api_url,
            bridge_secret,
            miniapp_url,
            legal_base_url,
            support_contact,
        }
    }
}
