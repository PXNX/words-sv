//! End-to-end tests: feed Telegram-shaped updates into `AppState::handle_update` and let it talk
//! to a local mock of the Telegram Bot API and of the WordCircle bridge over real HTTP, then assert
//! on the calls it made. No network access and no database are needed.

use std::collections::HashMap;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;

use deadpool_postgres::{Manager, ManagerConfig, Pool, RecyclingMethod};
use serde_json::{Value, json};
use tokio_postgres::NoTls;

use crate::config::Config;
use crate::handlers::AppState;
use crate::tg::BotApi;

#[derive(Clone, Debug)]
struct Call {
    path: String,
    authorization: Option<String>,
    body: Value,
}

impl Call {
    fn method(&self) -> &str {
        self.path.rsplit('/').next().unwrap_or("")
    }
}

/// A tiny HTTP server that records every request and answers like Telegram and the bridge would.
struct MockServer {
    base: String,
    addr: SocketAddr,
    calls: Arc<Mutex<Vec<Call>>>,
    stop: Arc<AtomicBool>,
}

impl MockServer {
    fn start() -> Self {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let calls = Arc::new(Mutex::new(Vec::new()));
        let stop = Arc::new(AtomicBool::new(false));
        let worker_calls = calls.clone();
        let worker_stop = stop.clone();
        thread::spawn(move || {
            for stream in listener.incoming() {
                if worker_stop.load(Ordering::SeqCst) {
                    break;
                }
                if let Ok(stream) = stream {
                    let calls = worker_calls.clone();
                    thread::spawn(move || serve(stream, calls));
                }
            }
        });
        Self {
            base: format!("http://{addr}"),
            addr,
            calls,
            stop,
        }
    }

    fn calls(&self) -> Vec<Call> {
        self.calls.lock().unwrap().clone()
    }

    fn telegram_calls(&self) -> Vec<Call> {
        self.calls()
            .into_iter()
            .filter(|c| c.path.contains("/botTEST/"))
            .collect()
    }

    fn last_telegram(&self) -> Call {
        self.telegram_calls()
            .pop()
            .expect("the bot made no Telegram call")
    }

    fn bridge_calls(&self) -> Vec<Call> {
        self.calls()
            .into_iter()
            .filter(|c| c.path.starts_with("/api/telegram/"))
            .collect()
    }
}

impl Drop for MockServer {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::SeqCst);
        // Wakes the blocking accept so the server thread can end.
        let _ = TcpStream::connect(self.addr);
    }
}

fn serve(mut stream: TcpStream, calls: Arc<Mutex<Vec<Call>>>) {
    let mut reader = BufReader::new(stream.try_clone().unwrap());
    let mut request_line = String::new();
    if reader.read_line(&mut request_line).is_err() {
        return;
    }
    let path = request_line
        .split_whitespace()
        .nth(1)
        .unwrap_or("")
        .to_string();
    let mut headers: HashMap<String, String> = HashMap::new();
    loop {
        let mut line = String::new();
        if reader.read_line(&mut line).unwrap_or(0) == 0 {
            break;
        }
        let line = line.trim_end();
        if line.is_empty() {
            break;
        }
        if let Some((key, value)) = line.split_once(':') {
            headers.insert(key.trim().to_lowercase(), value.trim().to_string());
        }
    }
    let len: usize = headers
        .get("content-length")
        .and_then(|v| v.parse().ok())
        .unwrap_or(0);
    let mut raw = vec![0u8; len];
    reader.read_exact(&mut raw).ok();
    let body: Value = serde_json::from_slice(&raw).unwrap_or(Value::Null);
    calls.lock().unwrap().push(Call {
        path: path.clone(),
        authorization: headers.get("authorization").cloned(),
        body,
    });

    let response = respond(&path).to_string();
    let _ = write!(
        stream,
        "HTTP/1.1 200 OK\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{}",
        response.len(),
        response
    );
}

fn respond(path: &str) -> Value {
    if path.ends_with("/api/telegram/start") {
        return json!({"result": "signed_in"});
    }
    if path.ends_with("/api/telegram/game") {
        return json!({"url": "https://words.test/play"});
    }
    if path.ends_with("/api/telegram/purchase") {
        return json!({});
    }
    match path.rsplit('/').next().unwrap_or("") {
        "sendMessage" | "sendGame" => json!({"ok": true, "result": {"message_id": 7}}),
        "getGameHighScores" => json!({"ok": true, "result": []}),
        _ => json!({"ok": true, "result": true}),
    }
}

fn state(server: &MockServer) -> AppState {
    let mut cfg = Config::test();
    cfg.words_api_url = server.base.clone();
    let bot = BotApi {
        api: format!("{}/botTEST", server.base),
        client: reqwest::Client::new(),
    };
    AppState::new(cfg, bot, dummy_db())
}

/// A pool that never connects: the database paths log their failure and carry on, which is what
/// the tests that do not touch Postgres need.
fn dummy_db() -> crate::store::Db {
    let pg: tokio_postgres::Config = "postgres://user:pass@127.0.0.1:1/test".parse().unwrap();
    let manager = Manager::from_config(
        pg,
        NoTls,
        ManagerConfig {
            recycling_method: RecyclingMethod::Fast,
        },
    );
    Pool::builder(manager).max_size(1).build().unwrap()
}

fn message(text: &str, chat_type: &str, language: Option<&str>) -> Value {
    let chat_id = if chat_type == "private" { 42 } else { -1001 };
    json!({
        "update_id": 1,
        "message": {
            "message_id": 10,
            "from": {"id": 42, "first_name": "Anna", "language_code": language},
            "chat": {"id": chat_id, "type": chat_type},
            "text": text,
        }
    })
}

fn callback(data: &str) -> Value {
    json!({
        "update_id": 2,
        "callback_query": {
            "id": "cb1",
            "from": {"id": 42, "first_name": "Anna", "language_code": "en"},
            "message": {"message_id": 10, "chat": {"id": 42, "type": "private"}},
            "data": data,
        }
    })
}

fn pre_checkout(payload: &str, total_amount: i64) -> Value {
    json!({
        "update_id": 3,
        "pre_checkout_query": {
            "id": "pc1",
            "from": {"id": 42, "language_code": "en"},
            "currency": "XTR",
            "total_amount": total_amount,
            "invoice_payload": payload,
        }
    })
}

fn inline_query(query: &str) -> Value {
    json!({
        "update_id": 4,
        "inline_query": {"id": "iq1", "from": {"id": 42, "language_code": "en"}, "query": query}
    })
}

fn buttons(call: &Call) -> Vec<Value> {
    call.body["reply_markup"]["inline_keyboard"]
        .as_array()
        .map(|rows| {
            rows.iter()
                .flat_map(|row| row.as_array().cloned().unwrap_or_default())
                .collect()
        })
        .unwrap_or_default()
}

fn has_button(call: &Call, field: &str, value: &str) -> bool {
    buttons(call)
        .iter()
        .any(|b| b[field].as_str() == Some(value))
}

#[tokio::test]
async fn start_in_a_private_chat_embeds_the_web_app() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/start", "private", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "sendMessage");
    assert!(
        call.body["text"]
            .as_str()
            .unwrap()
            .contains("Welcome to WordCircle")
    );
    assert_eq!(
        call.body["reply_markup"]["inline_keyboard"][0][0]["web_app"]["url"],
        "https://words.test"
    );
}

#[tokio::test]
async fn start_in_a_group_links_instead_of_embedding_the_app() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/start", "group", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(
        call.body["reply_markup"]["inline_keyboard"][0][0]["url"],
        "https://words.test"
    );
    assert!(
        call.body["reply_markup"]["inline_keyboard"][0][0]
            .get("web_app")
            .is_none()
    );
}

#[tokio::test]
async fn german_users_get_german_texts() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/start", "private", Some("de-AT")))
        .await;
    assert!(
        server.last_telegram().body["text"]
            .as_str()
            .unwrap()
            .contains("Willkommen bei WordCircle")
    );
}

#[tokio::test]
async fn donate_lists_the_tiers_and_the_custom_option() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/donate", "private", None))
        .await;

    let call = server.last_telegram();
    for tier in [
        "donate:25",
        "donate:50",
        "donate:100",
        "donate:250",
        "donate:500",
        "donate:custom",
    ] {
        assert!(
            has_button(&call, "callback_data", tier),
            "{tier} is missing"
        );
    }
}

#[tokio::test]
async fn custom_donations_send_an_invoice() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/donate 750", "private", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "sendInvoice");
    assert_eq!(call.body["payload"], "donation:750:42");
    assert_eq!(call.body["currency"], "XTR");
    assert_eq!(call.body["prices"][0]["amount"], 750);
}

#[tokio::test]
async fn out_of_range_donations_explain_the_range() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/donate 7", "private", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "sendMessage");
    assert!(call.body["text"].as_str().unwrap().contains("500"));
}

#[tokio::test]
async fn donation_callbacks_send_an_invoice() {
    let server = MockServer::start();
    state(&server).handle_update(&callback("donate:100")).await;

    let invoice = server
        .telegram_calls()
        .into_iter()
        .find(|c| c.method() == "sendInvoice")
        .expect("no invoice");
    assert_eq!(invoice.body["payload"], "donation:100:42");
}

#[tokio::test]
async fn pre_checkout_accepts_a_matching_donation() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&pre_checkout("donation:100:42", 100))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "answerPreCheckoutQuery");
    assert_eq!(call.body["ok"], true);
}

#[tokio::test]
async fn pre_checkout_rejects_a_wrong_amount() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&pre_checkout("donation:100:42", 99))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.body["ok"], false);
    assert!(!call.body["error_message"].as_str().unwrap().is_empty());
}

#[tokio::test]
async fn bridge_links_sign_in_through_the_api() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/start l_abcdefgh1234", "private", None))
        .await;

    let bridge = server.bridge_calls();
    assert_eq!(bridge.len(), 1);
    assert_eq!(bridge[0].path, "/api/telegram/start");
    assert_eq!(bridge[0].authorization.as_deref(), Some("Bearer secret"));
    assert_eq!(bridge[0].body["payload"], "l_abcdefgh1234");
    assert_eq!(bridge[0].body["userId"], 42);
    assert!(
        server.last_telegram().body["text"]
            .as_str()
            .unwrap()
            .contains("Signed in")
    );
}

#[tokio::test]
async fn inline_queries_answer_with_matching_games() {
    let server = MockServer::start();
    state(&server).handle_update(&inline_query("wordle")).await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "answerInlineQuery");
    assert_eq!(call.body["results"][0]["game_short_name"], "wordle");
}

#[tokio::test]
async fn inline_queries_without_matches_answer_empty() {
    let server = MockServer::start();
    state(&server).handle_update(&inline_query("nope")).await;

    let call = server.last_telegram();
    assert_eq!(call.body["results"], json!([]));
    assert_eq!(call.body["cache_time"], 60);
}

#[tokio::test]
async fn games_in_a_private_chat_point_to_groups() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/games", "private", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "sendMessage");
    assert!(call.body["text"].as_str().unwrap().contains("group"));
}

#[tokio::test]
async fn games_in_a_group_are_posted() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/games wordle", "group", None))
        .await;

    let call = server.last_telegram();
    assert_eq!(call.method(), "sendGame");
    assert_eq!(call.body["game_short_name"], "wordle");
}

#[tokio::test]
async fn unknown_commands_are_ignored() {
    let server = MockServer::start();
    state(&server)
        .handle_update(&message("/nope", "private", None))
        .await;
    assert!(server.telegram_calls().is_empty());
}
