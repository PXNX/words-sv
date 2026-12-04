import asyncio
import os
import sys
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "bot"))

import rust_api


def test_no_base_url_returns_none(monkeypatch):
    monkeypatch.delenv("BOT_API_URL", raising=False)
    assert asyncio.run(rust_api.is_bridge_payload("r_abcdefgh")) is None
    assert asyncio.run(rust_api.get_version()) is None


def test_is_bridge_payload_calls_service(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        assert request.url.path == "/bridge/is-payload"
        return httpx.Response(200, json={"ok": True})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    assert asyncio.run(rust_api.is_bridge_payload("r_abcdefgh", client=client)) is True
    asyncio.run(client.aclose())


def test_cut_utf16_calls_service(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        assert request.url.path == "/bridge/cut"
        return httpx.Response(200, json={"value": "😀"})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    assert asyncio.run(rust_api.cut_utf16("😀😀", 2, client=client)) == "😀"
    asyncio.run(client.aclose())


def test_format_top_returns_text(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        assert request.url.path == "/games/format-top"
        return httpx.Response(200, json={"text": "<b>Wordle</b>\n🥇 A – 10"})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    text = asyncio.run(rust_api.format_top("Wordle", [{"position": 1, "first_name": "A", "score": 10}], client=client))
    assert "🥇 A – 10" in text
    asyncio.run(client.aclose())


def test_service_failure_returns_none(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        return httpx.Response(500, json={"error": "boom"})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    assert asyncio.run(rust_api.get_version(client=client)) is None
    asyncio.run(client.aclose())

def test_parse_bridge_payload(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        assert request.url.path == "/bridge/parse-payload"
        return httpx.Response(200, json={"ok": True, "kind": "r", "code": "abcdefgh"})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    assert asyncio.run(rust_api.parse_bridge_payload("r_abcdefgh", client=client)) == {"ok": True, "kind": "r", "code": "abcdefgh"}
    asyncio.run(client.aclose())


def test_lang_of(monkeypatch):
    monkeypatch.setenv("BOT_API_URL", "http://bot-api.test")

    def handler(request: httpx.Request):
        assert request.url.path == "/lang"
        assert request.url.params["code"] == "de-AT"
        return httpx.Response(200, json={"lang": "de"})

    client = httpx.AsyncClient(transport=httpx.MockTransport(handler))
    assert asyncio.run(rust_api.lang_of("de-AT", client=client)) == "de"
    asyncio.run(client.aclose())
