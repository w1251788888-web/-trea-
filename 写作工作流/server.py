import json
import os
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlparse
import urllib.request


ROOT = Path(__file__).resolve().parent
WEB_DIR = ROOT / "web"


def _read_body(handler: BaseHTTPRequestHandler) -> bytes:
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length <= 0:
        return b""
    return handler.rfile.read(length)


def _json_response(handler: BaseHTTPRequestHandler, status: int, payload: dict) -> None:
    raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(raw)))
    handler.end_headers()
    handler.wfile.write(raw)


def _proxy_openai_compatible(
    *,
    base_url: str,
    api_key: str,
    path: str,
    body: dict,
) -> tuple[int, dict]:
    url = base_url.rstrip("/") + path
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"error": {"message": raw}}


def _proxy_get_json(*, base_url: str, api_key: str, path: str) -> tuple[int, dict]:
    url = base_url.rstrip("/") + path
    req = urllib.request.Request(
        url,
        method="GET",
        headers={
            "Authorization": f"Bearer {api_key}",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, json.loads(raw)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", errors="replace")
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"error": {"message": raw}}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/healthz":
            _json_response(self, 200, {"ok": True})
            return

        if path == "/" or path == "":
            path = "/index.html"

        file_path = (WEB_DIR / path.lstrip("/")).resolve()
        if not str(file_path).startswith(str(WEB_DIR.resolve())):
            self.send_response(403)
            self.end_headers()
            return

        if not file_path.exists() or not file_path.is_file():
            self.send_response(404)
            self.end_headers()
            return

        ext = file_path.suffix.lower()
        content_type = {
            ".html": "text/html; charset=utf-8",
            ".js": "text/javascript; charset=utf-8",
            ".css": "text/css; charset=utf-8",
            ".json": "application/json; charset=utf-8",
            ".svg": "image/svg+xml",
            ".png": "image/png",
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".ico": "image/x-icon",
        }.get(ext, "application/octet-stream")

        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path not in ("/api/chat_completions", "/api/embeddings", "/api/models"):
            _json_response(self, 404, {"error": {"message": "Not found"}})
            return

        raw = _read_body(self)
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            _json_response(self, 400, {"error": {"message": "Invalid JSON"}})
            return

        base_url = (body.get("base_url") or os.getenv("WRITERFLOW_BASE_URL") or "").strip()
        api_key = (body.get("api_key") or os.getenv("WRITERFLOW_API_KEY") or "").strip()
        model = (body.get("model") or os.getenv("WRITERFLOW_MODEL") or "").strip()

        if not base_url:
            _json_response(self, 400, {"error": {"message": "base_url 不能为空"}})
            return
        if not api_key:
            _json_response(self, 400, {"error": {"message": "api_key 不能为空"}})
            return
        if not model and path == "/api/chat_completions":
            _json_response(self, 400, {"error": {"message": "model 不能为空"}})
            return

        if path == "/api/chat_completions":
            messages = body.get("messages")
            temperature = body.get("temperature", 0.7)
            if not isinstance(messages, list) or not messages:
                _json_response(self, 400, {"error": {"message": "messages 不能为空"}})
                return
            status, resp = _proxy_openai_compatible(
                base_url=base_url,
                api_key=api_key,
                path="/v1/chat/completions",
                body={
                    "model": model,
                    "messages": messages,
                    "temperature": temperature,
                },
            )
            _json_response(self, status, resp)
            return

        if path == "/api/embeddings":
            input_text = body.get("input")
            if input_text is None:
                _json_response(self, 400, {"error": {"message": "input 不能为空"}})
                return
            if not model:
                _json_response(self, 400, {"error": {"message": "model 不能为空（用于 embeddings）"}})
                return
            status, resp = _proxy_openai_compatible(
                base_url=base_url,
                api_key=api_key,
                path="/v1/embeddings",
                body={
                    "model": model,
                    "input": input_text,
                },
            )
            _json_response(self, status, resp)
            return

        if path == "/api/models":
            status, resp = _proxy_get_json(
                base_url=base_url,
                api_key=api_key,
                path="/v1beta/models",
            )
            if status >= 400:
                status, resp = _proxy_get_json(
                    base_url=base_url,
                    api_key=api_key,
                    path="/v1/models",
                )
            data = resp.get("data") if isinstance(resp, dict) else None
            if not isinstance(data, list):
                _json_response(self, status, resp)
                return
            models = []
            for m in data:
                mid = ""
                if isinstance(m, str):
                    mid = m
                elif isinstance(m, dict):
                    mid = str(m.get("id") or m.get("name") or m.get("model") or "")
                mid = mid.strip()
                if mid:
                    models.append({"id": mid})
            models.sort(key=lambda x: x["id"])
            _json_response(self, 200, {"models": models})
            return


def main():
    port = int(os.getenv("PORT") or os.getenv("WRITERFLOW_PORT") or "8080")
    host = os.getenv("HOST") or "0.0.0.0"
    server = HTTPServer((host, port), Handler)
    print(f"Listening on {host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
