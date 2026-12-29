"""Spusti lokalni HTTP server pro Anglictinu 2.0."""

from __future__ import annotations

import argparse
from contextlib import closing
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sqlite3
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
FEEDBACK_PATH = "/api/feedback"
FEEDBACK_DB = ROOT / ".local" / "feedback.sqlite3"
FEEDBACK_SCHEMA = ROOT / "migrations" / "0001_feedback.sql"
FIELD_LIMITS = {"topic": 40, "prompt": 1000, "answer": 1500, "note": 500}
MAX_BODY = 8192


class DevelopmentHandler(SimpleHTTPRequestHandler):
    """Always serve the current files when the app is reloaded."""

    feedback_db = FEEDBACK_DB

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def feedback_reply(self, status: int) -> None:
        body = json.dumps({"ok": status == 202}).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        if status == 405:
            self.send_header("Allow", "POST")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def send_head(self):
        if urlsplit(self.path).path == FEEDBACK_PATH:
            self.feedback_reply(405)
            return None
        return super().send_head()

    def do_POST(self) -> None:
        if urlsplit(self.path).path != FEEDBACK_PATH:
            self.send_error(404)
            return
        origin = self.headers.get("Origin")
        port = self.server.server_port
        if origin and origin not in {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}:
            self.feedback_reply(403)
            return
        if self.headers.get_content_type() != "application/json":
            self.feedback_reply(415)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > MAX_BODY:
                self.feedback_reply(413)
                return
            if length <= 0:
                self.feedback_reply(400)
                return
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(data, dict):
                raise ValueError
            card_id = data.get("cardId")
            if type(card_id) is not int or not 0 <= card_id <= (1 << 53) - 1:
                raise ValueError
            values = []
            for field, limit in FIELD_LIMITS.items():
                raw = data.get(field)
                if field == "note" and raw is None:
                    raw = ""
                if not isinstance(raw, str):
                    raise ValueError
                value = raw.strip()
                if (field != "note" and not value) or len(value) > limit:
                    raise ValueError
                value.encode("utf-8")
                values.append(value)
        except ValueError:
            self.feedback_reply(400)
            return

        try:
            self.feedback_db.parent.mkdir(parents=True, exist_ok=True)
            with closing(sqlite3.connect(self.feedback_db)) as db, db:
                db.executescript(FEEDBACK_SCHEMA.read_text(encoding="utf-8"))
                db.execute(
                    """INSERT INTO feedback (card_id, topic, prompt, answer, note)
                    VALUES (?, ?, ?, ?, ?) ON CONFLICT (card_id, topic, prompt, answer, note) DO NOTHING""",
                    (card_id, *values),
                )
        except (OSError, sqlite3.Error):
            self.log_error("Could not save feedback")
            self.feedback_reply(503)
            return
        self.feedback_reply(202)


def list_feedback() -> None:
    if not FEEDBACK_DB.exists():
        return
    with closing(sqlite3.connect(FEEDBACK_DB.as_uri() + "?mode=ro", uri=True)) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute("SELECT * FROM feedback WHERE reviewed_at IS NULL ORDER BY id")
        for row in rows:
            print(json.dumps(dict(row)))


def parse_arguments() -> argparse.Namespace:
    """Vrati parametry prikazove radky pro lokalni vyvojovy server."""
    parser = argparse.ArgumentParser(description="Spusti lokalni server pro Anglictinu 2.0.")
    parser.add_argument(
        "--port",
        type=int,
        default=8000,
        help="Port serveru (vychozi: 8000).",
    )
    parser.add_argument("--list-feedback", action="store_true", help="Vypise mistni polozky ke kontrole.")
    return parser.parse_args()


def main() -> None:
    """Naserviruje obsah projektu a po ukonceni server korektne zavre."""
    arguments = parse_arguments()
    if arguments.list_feedback:
        list_feedback()
        return
    public = ROOT / "public"
    request_handler = partial(DevelopmentHandler, directory=str(public))
    server = ThreadingHTTPServer(("127.0.0.1", arguments.port), request_handler)

    print(f"Anglictina 2.0 je dostupna na http://127.0.0.1:{arguments.port}")
    print("Server ukoncite klavesovou zkratkou Ctrl+C.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer je ukoncen.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
