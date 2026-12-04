"""Optional client for the Rust bot-api REST service.

When BOT_API_URL is set, these helpers call the Rust service. They return None on any failure so
callers can fall back to the local Python implementation.
"""
from __future__ import annotations

import logging
import os
from typing import Any

import httpx

logger = logging.getLogger(__name__)


def _base_url() -> str:
    return os.getenv("BOT_API_URL", "").rstrip("/")


async def _post(path: str, payload: dict[str, Any], client: httpx.AsyncClient | None = None) -> dict[str, Any] | None:
    base = _base_url()
    if not base:
        return None
    own = client is None
    client = client or httpx.AsyncClient(timeout=5)
    try:
        resp = await client.post(f"{base}{path}", json=payload)
        resp.raise_for_status()
        data = resp.json()
        return data if isinstance(data, dict) else None
    except Exception:
        logger.debug("rust bot-api call failed: %s", path, exc_info=True)
        return None
    finally:
        if own:
            await client.aclose()


async def _get(path: str, params: dict[str, Any] | None = None, client: httpx.AsyncClient | None = None) -> Any:
    base = _base_url()
    if not base:
        return None
    own = client is None
    client = client or httpx.AsyncClient(timeout=5)
    try:
        resp = await client.get(f"{base}{path}", params=params)
        resp.raise_for_status()
        return resp.json()
    except Exception:
        logger.debug("rust bot-api call failed: %s", path, exc_info=True)
        return None
    finally:
        if own:
            await client.aclose()


async def is_bridge_payload(payload: str, client: httpx.AsyncClient | None = None) -> bool | None:
    data = await _post("/bridge/is-payload", {"payload": payload}, client=client)
    if data is None:
        return None
    return bool(data.get("ok"))


async def parse_bridge_payload(payload: str, client: httpx.AsyncClient | None = None) -> dict[str, Any] | None:
    data = await _post("/bridge/parse-payload", {"payload": payload}, client=client)
    if data is None:
        return None
    if not data.get("ok"):
        return {"ok": False}
    return {"ok": True, "kind": data.get("kind"), "code": data.get("code")}


async def lang_of(language_code: str | None, client: httpx.AsyncClient | None = None) -> str | None:
    data = await _get("/lang", params={"code": language_code}, client=client)
    if not isinstance(data, dict):
        return None
    lang = data.get("lang")
    return lang if isinstance(lang, str) else None


async def cut_utf16(value: str, units: int, client: httpx.AsyncClient | None = None) -> str | None:
    data = await _post("/bridge/cut", {"value": value, "units": units}, client=client)
    if data is None:
        return None
    val = data.get("value")
    return val if isinstance(val, str) else None


async def format_top(name: str, scores: list[dict[str, Any]], limit: int = 10, client: httpx.AsyncClient | None = None) -> str | None:
    data = await _post("/games/format-top", {"name": name, "scores": scores, "limit": limit}, client=client)
    if data is None:
        return None
    text = data.get("text")
    return text if isinstance(text, str) else None


async def get_version(client: httpx.AsyncClient | None = None) -> str | None:
    data = await _get("/version", client=client)
    if not isinstance(data, dict):
        return None
    v = data.get("version")
    return v if isinstance(v, str) and v else None
