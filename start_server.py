"""Spusti lokalni HTTP server pro staticke vzdelavaci hry."""

from __future__ import annotations

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class DevelopmentHandler(SimpleHTTPRequestHandler):
    """Always serve the current files when the local game is reloaded."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def parse_arguments() -> argparse.Namespace:
    """Vrati parametry prikazove radky pro lokalni vyvojovy server."""
    parser = argparse.ArgumentParser(description="Spusti lokalni server pro detske hry.")
    parser.add_argument(
        "--port",
        type=int,
        default=8000,
        help="Port serveru (vychozi: 8000).",
    )
    return parser.parse_args()


def main() -> None:
    """Naserviruje obsah projektu a po ukonceni server korektne zavre."""
    arguments = parse_arguments()
    project_root = Path(__file__).resolve().parent
    request_handler = partial(DevelopmentHandler, directory=str(project_root))
    server = ThreadingHTTPServer(("127.0.0.1", arguments.port), request_handler)

    print(f"Hry jsou dostupne na http://localhost:{arguments.port}")
    print("Server ukoncite klavesovou zkratkou Ctrl+C.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer je ukoncen.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
