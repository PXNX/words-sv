use anyhow::Result;
use serde_json::{Value, json};

#[derive(Clone)]
pub struct BotApi {
    pub api: String,
    pub client: reqwest::Client,
}

impl BotApi {
    pub fn new(token: &str) -> Result<Self> {
        let client = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(40))
            .connect_timeout(std::time::Duration::from_secs(10))
            .build()?;
        Ok(Self {
            api: format!("https://api.telegram.org/bot{token}"),
            client,
        })
    }

    pub async fn call(&self, method: &str, body: &Value) -> Result<Value> {
        let resp = self
            .client
            .post(format!("{}/{}", self.api, method))
            .json(body)
            .send()
            .await?;
        let value: Value = resp.json().await?;
        if !value.get("ok").and_then(Value::as_bool).unwrap_or(false) {
            tracing::warn!(method, response = %value, "Telegram call failed");
        }
        Ok(value)
    }

    pub async fn call_multipart(
        &self,
        method: &str,
        form: reqwest::multipart::Form,
    ) -> Result<Value> {
        let resp = self
            .client
            .post(format!("{}/{}", self.api, method))
            .multipart(form)
            .send()
            .await?;
        let value: Value = resp.json().await?;
        if !value.get("ok").and_then(Value::as_bool).unwrap_or(false) {
            tracing::warn!(method, response = %value, "Telegram call failed");
        }
        Ok(value)
    }

    pub async fn send_message(
        &self,
        chat_id: i64,
        text: &str,
        reply_markup: Option<Value>,
    ) -> Result<Value> {
        let mut body = json!({
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": true,
        });
        if let Some(m) = reply_markup {
            body["reply_markup"] = m;
        }
        self.call("sendMessage", &body).await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn api_url_embeds_the_token() {
        let bot = BotApi::new("123:abc").unwrap();
        assert_eq!(bot.api, "https://api.telegram.org/bot123:abc");
    }
}
