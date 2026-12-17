mod bridge;
mod games;
mod texts;
mod version;

use axum::{
    Json, Router,
    extract::{Path, Query},
    http::StatusCode,
    routing::{get, post},
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Serialize)]
struct Health {
    ok: bool,
}

async fn health() -> Json<Health> {
    Json(Health { ok: true })
}

#[derive(Deserialize)]
struct GamesQuery {
    lang: Option<String>,
    q: Option<String>,
}

async fn list_games(Query(q): Query<GamesQuery>) -> Json<Vec<games::Game>> {
    let lang = q.lang.as_deref().unwrap_or("en");
    let query = q.q.as_deref().unwrap_or("");
    Json(games::matching_games(query, lang))
}

#[derive(Deserialize)]
struct GameQuery {
    lang: Option<String>,
}

async fn get_game(
    Path(id): Path<String>,
    Query(q): Query<GameQuery>,
) -> (StatusCode, Json<serde_json::Value>) {
    let lang = q.lang.as_deref().unwrap_or("en");
    match games::find_game(&id) {
        Some(g) => {
            let name = if lang == "de" {
                g.de.clone()
            } else {
                g.en.clone()
            };
            let about = games::game_about(&id, lang);
            (
                StatusCode::OK,
                Json(serde_json::json!({
                    "id": g.id,
                    "name": name,
                    "about": about,
                    "raw": g
                })),
            )
        }
        None => (
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({"error":"not_found"})),
        ),
    }
}

#[derive(Deserialize)]
struct FormatTopReq {
    name: String,
    scores: Vec<games::TopScore>,
    limit: Option<usize>,
}

#[derive(Serialize)]
struct FormatTopResp {
    text: String,
}

async fn format_top(Json(req): Json<FormatTopReq>) -> Json<FormatTopResp> {
    let limit = req.limit.unwrap_or(10);
    Json(FormatTopResp {
        text: games::format_top(&req.name, &req.scores, limit),
    })
}

#[derive(Deserialize)]
struct TextReq {
    lang: String,
    key: String,
    #[serde(default)]
    vars: HashMap<String, String>,
    legal_base_url: Option<String>,
    support_contact: Option<String>,
}

async fn get_text(Json(req): Json<TextReq>) -> (StatusCode, Json<serde_json::Value>) {
    let ctx = texts::TextContext {
        legal_base_url: req
            .legal_base_url
            .unwrap_or_else(|| "https://wordcircle.app".into()),
        support_contact: req
            .support_contact
            .unwrap_or_else(|| "support@wordcircle.app".into()),
    };
    match texts::text(&req.lang, &req.key, &ctx, &req.vars) {
        Some(t) => (StatusCode::OK, Json(serde_json::json!({"text": t}))),
        None => (
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({"error":"not_found"})),
        ),
    }
}

#[derive(Deserialize)]
struct PayloadReq {
    payload: String,
}

#[derive(Serialize)]
struct BoolResp {
    ok: bool,
}

async fn is_bridge_payload(Json(req): Json<PayloadReq>) -> Json<BoolResp> {
    Json(BoolResp {
        ok: bridge::is_bridge_payload(&req.payload),
    })
}

#[derive(Deserialize)]
struct CutReq {
    value: String,
    units: usize,
}

#[derive(Serialize)]
struct CutResp {
    value: String,
}

async fn cut_utf16(Json(req): Json<CutReq>) -> Json<CutResp> {
    Json(CutResp {
        value: bridge::cut_utf16(&req.value, req.units),
    })
}

async fn parse_bridge_payload(
    Json(req): Json<PayloadReq>,
) -> (StatusCode, Json<serde_json::Value>) {
    match bridge::parse_bridge_payload(&req.payload) {
        Some(p) => (
            StatusCode::OK,
            Json(serde_json::json!({ "ok": true, "kind": p.kind, "code": p.code })),
        ),
        None => (StatusCode::OK, Json(serde_json::json!({ "ok": false }))),
    }
}

#[derive(Deserialize)]
struct LangQuery {
    code: Option<String>,
}

async fn lang(Query(q): Query<LangQuery>) -> Json<serde_json::Value> {
    let lang = texts::lang_of(q.code.as_deref());
    Json(serde_json::json!({ "lang": lang }))
}

async fn get_version() -> Json<version::VersionInfo> {
    let env = std::env::var("APP_VERSION").ok();
    let cwd = std::env::current_dir().ok();
    let v = version::find_version(cwd.as_deref(), env.as_deref());
    Json(version::VersionInfo { version: v })
}

fn app() -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/games", get(list_games))
        .route("/games/{id}", get(get_game))
        .route("/games/format-top", post(format_top))
        .route("/text", post(get_text))
        .route("/lang", get(lang))
        .route("/bridge/is-payload", post(is_bridge_payload))
        .route("/bridge/parse-payload", post(parse_bridge_payload))
        .route("/bridge/cut", post(cut_utf16))
        .route("/version", get(get_version))
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
        .init();
    let port = std::env::var("PORT")
        .ok()
        .and_then(|p| p.parse().ok())
        .unwrap_or(8787);
    let addr = std::net::SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(addr).await.expect("bind");
    tracing::info!("listening on {addr}");
    axum::serve(listener, app()).await.expect("serve");
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::Request;
    use http_body_util::BodyExt;
    use tower::ServiceExt;

    async fn body_json(resp: axum::response::Response) -> serde_json::Value {
        let bytes = resp.into_body().collect().await.unwrap().to_bytes();
        serde_json::from_slice(&bytes).unwrap()
    }

    #[tokio::test]
    async fn health_ok() {
        let app = app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/health")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(resp.status(), StatusCode::OK);
        let json = body_json(resp).await;
        assert_eq!(json["ok"], true);
    }

    #[tokio::test]
    async fn games_list_and_get() {
        let app = app();
        let resp = app
            .clone()
            .oneshot(
                Request::builder()
                    .uri("/games?lang=de")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert_eq!(json.as_array().unwrap().len(), 4);

        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/games/wordle?lang=de")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["name"], "Wordle");
    }

    #[tokio::test]
    async fn format_top_endpoint() {
        let app = app();
        let req = Request::builder().method("POST").uri("/games/format-top")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"Wordle","scores":[{"position":1,"first_name":"A","score":10}],"limit":10}"#)).unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert!(json["text"].as_str().unwrap().contains("🥇 A – 10"));
    }

    #[tokio::test]
    async fn bridge_cut_endpoint() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/bridge/cut")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"value":"😀😀","units":2}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["value"], "😀");
    }

    #[tokio::test]
    async fn bridge_payload_endpoint() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/bridge/is-payload")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"payload":"r_abcdefgh"}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["ok"], true);

        let app = super::app();
        let req = Request::builder()
            .method("POST")
            .uri("/bridge/is-payload")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"payload":"bad"}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["ok"], false);
    }

    #[tokio::test]
    async fn text_endpoint() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/text")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"lang":"de","key":"open_app","vars":{}}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        assert_eq!(resp.status(), StatusCode::OK);
        let json = body_json(resp).await;
        assert_eq!(json["text"], "📚 WordCircle öffnen");
    }

    #[tokio::test]
    async fn text_endpoint_unknown() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/text")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"lang":"en","key":"nope","vars":{}}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        assert_eq!(resp.status(), StatusCode::NOT_FOUND);
    }

    #[tokio::test]
    async fn version_endpoint() {
        let app = app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/version")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(resp.status(), StatusCode::OK);
        let json = body_json(resp).await;
        assert!(json.get("version").is_some());
    }

    #[tokio::test]
    async fn game_not_found() {
        let app = app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/games/nope")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(resp.status(), StatusCode::NOT_FOUND);
    }

    #[tokio::test]
    async fn game_about_is_localized() {
        let app = app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/games/scribble?lang=de")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert!(json["about"].as_str().unwrap().contains("zeichnet"));

        let app = super::app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/games/scribble?lang=en")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert!(json["about"].as_str().unwrap().contains("draws"));
    }

    #[tokio::test]
    async fn text_endpoint_defaults_the_context() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/text")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"lang":"de","key":"open_app"}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        assert_eq!(resp.status(), StatusCode::OK);
        let json = body_json(resp).await;
        assert_eq!(json["text"], "📚 WordCircle öffnen");
    }

    #[tokio::test]
    async fn bridge_cut_keeps_whole_units() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/bridge/cut")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"value":"a😀b","units":2}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["value"], "a");
    }

    #[tokio::test]
    async fn lang_endpoint() {
        let app = app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/lang?code=de-AT")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["lang"], "de");

        let app = super::app();
        let resp = app
            .oneshot(
                Request::builder()
                    .uri("/lang?code=en")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["lang"], "en");
    }

    #[tokio::test]
    async fn parse_bridge_payload_endpoint() {
        let app = app();
        let req = Request::builder()
            .method("POST")
            .uri("/bridge/parse-payload")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"payload":"r_abcdefgh"}"#))
            .unwrap();
        let resp = app.oneshot(req).await.unwrap();
        let json = body_json(resp).await;
        assert_eq!(json["ok"], true);
        assert_eq!(json["kind"], "r");
        assert_eq!(json["code"], "abcdefgh");
    }
}
