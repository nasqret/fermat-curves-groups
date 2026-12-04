"""Render the social-preview image infographic/og.png (1200 x 630) with the page's own engine.

Serves infographic/ on a throwaway local port, plus /_og.html: a copy of index.html whose stage is pinned to
1200 x 630 CSS px over the rest of the page. Headless Chrome screenshots it at 2x; the result is downsampled.
Run from anywhere:  python3 scripts/make_og.py [t]     (default t = 86.6: the cubic turning blue, PLOT TWIST)
"""
import functools
import http.server
import pathlib
import subprocess
import sys
import tempfile
import threading

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "infographic"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 1200, 630
PIN = (f"<style>html,body{{margin:0;overflow:hidden}}"
       f".stage{{position:fixed!important;left:0!important;top:0!important;width:{W}px!important;height:{H}px!important;"
       f"aspect-ratio:auto!important;border:0!important;border-radius:0!important;z-index:9999}}</style>\n</head>")


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] == "/_og.html":
            html = (SITE / "index.html").read_text(encoding="utf-8")
            assert html.count("</head>") == 1
            body = html.replace("</head>", PIN).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

    def log_message(self, *args):
        pass


def main() -> int:
    t = sys.argv[1] if len(sys.argv) > 1 else "86.6"
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        with tempfile.TemporaryDirectory() as tmp:
            shot = pathlib.Path(tmp) / "og2x.png"
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
                            f"--user-data-dir={tmp}/profile", f"--window-size={W},{H}", "--force-device-scale-factor=2",
                            "--virtual-time-budget=3000", f"--screenshot={shot}",
                            f"http://127.0.0.1:{srv.server_address[1]}/_og.html?t={t}"],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
            img = Image.open(shot).convert("RGB")
            assert img.size == (2 * W, 2 * H), img.size
            out = SITE / "og.png"
            img.resize((W, H), Image.LANCZOS).save(out, optimize=True)
            print(f"wrote {out.relative_to(ROOT)} ({W}x{H}, t = {t}, {out.stat().st_size // 1024} KiB)")
    finally:
        srv.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
