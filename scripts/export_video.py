"""Export the animation as an MP4 for social media (X): H.264 High, 1920 x 1080, 60 fps, BT.709, no audio.

Every frame comes from the page's own engine: window.__stage.seek(t) renders a pure function of t, so frames are
rendered one by one (never screen-recorded) and none can be dropped. Headless Chrome loads a copy of the page whose
stage is pinned to 800 x 450 CSS px (the desktop proportions) at device pixel ratio 2.4; for this export only, the
served stage.js lifts its DPR cap of 2. Each frame goes as a PNG to this script, which pipes it into ffmpeg.
A title card (drawn over the blank first frame, so the cut is seamless) opens the video, and an end card with
the page's address follows the last frame.

    python3 scripts/export_video.py                                  # -> dist/fermat-curve-fight.mp4
    python3 scripts/export_video.py --from 80 --to 84 --fps 30 --no-endcard --out /tmp/test.mp4
"""
import argparse
import functools
import shutil
import http.server
import json
import pathlib
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "infographic"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
CSS_W, CSS_H, DPR = 800, 450, 2.4          # 1920 x 1080 device pixels
W, H = round(CSS_W * DPR), round(CSS_H * DPR)
PAGE_URL = "bnaskrecki.faculty.wmi.amu.edu.pl/fermat"
DPR_CAP = "Math.min(devicePixelRatio || 1, 2)"
MIN_FREE = 1 << 30                          # bytes of free disk the export insists on

PIN = (f"<style>html,body{{margin:0;overflow:hidden}}"
       f".stage{{position:fixed!important;left:0!important;top:0!important;width:{CSS_W}px!important;height:{CSS_H}px!important;"
       f"aspect-ratio:auto!important;border:0!important;border-radius:0!important;z-index:9999}}</style>\n</head>")

EXPORT_JS = r"""<script>
(async () => {
  const P = new URLSearchParams(location.search), post = (p, body) => fetch(p, { method: 'POST', body });
  try {
    const fps = +P.get('fps'), from = +P.get('from'), to = P.has('to') ? +P.get('to') : SC.END;
    const endcard = P.get('endcard') === '1', titlecard = P.get('titlecard') === '1', W = +P.get('w'), H = +P.get('h'), url = P.get('url');
    await document.fonts.ready;
    const sample = 'Aa0é·?!';
    await Promise.all(['40px Bangers', '500 20px Inter', '600 20px Inter', '700 20px Inter', '800 20px Inter'].map(f => document.fonts.load(f, sample)));
    if (FX.missing.size) throw new Error('formulas missing from texpaths.js: ' + [...FX.missing].join(' | '));
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const cv = document.getElementById('cv'), C = FX.V.C;
    await post('/info', JSON.stringify({ w: cv.width, h: cv.height, end: SC.END, dpr: devicePixelRatio,
      bangers: document.fonts.check('40px Bangers'), inter: document.fonts.check('800 20px Inter') }));
    if (cv.width !== W || cv.height !== H) throw new Error(`canvas is ${cv.width}x${cv.height}, expected ${W}x${H}`);
    const oc = document.createElement('canvas'); oc.width = W; oc.height = H;
    const o = oc.getContext('2d');
    let i = 0;
    const emit = async () => { const b = await new Promise(r => oc.toBlob(r, 'image/png')); await post('/frame?i=' + i++, b); };
    const ease = x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    const copy = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d'); g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.drawImage(cv, 0, 0); return k; };
    __stage.seek(0);
    const blank = copy();                       // the stage's own empty graph paper at t = 0
    const centred = (c, s, font, y, col) => { c.font = font; c.fillStyle = col; c.fillText(s, (W - c.measureText(s).width) / 2, y); };
    const words = (c, kind, a) => {
      const u = H / 1080;
      c.save(); c.globalAlpha = a; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      centred(c, 'Only one exponent survives', `800 ${100 * u}px Inter`, 420 * u, C.ink);
      FX.rich(c, '$x^k + y^k = 1$', W / 2, 610 * u, 118 * u, { base: 'alphabetic', halo: false });   // LaTeX, from texpaths.js
      if (kind === 'title') centred(c, 'A line, a circle, a cubic, then curves with holes.', `500 ${44 * u}px Inter`, 800 * u, C.mute);
      else {
        centred(c, url, `700 ${54 * u}px Inter`, 830 * u, C.g1);
        centred(c, 'The interactive version, with the code behind every number', `500 ${34 * u}px Inter`, 900 * u, C.mute);
      }
      c.restore();
    };
    const card = (kind, a) => { o.globalAlpha = 1; o.drawImage(blank, 0, 0); words(o, kind, a); };
    if (titlecard) {
      for (let k = 0; k < Math.round(1.3 * fps); k++) { card('title', 1); await emit(); }
      const fadeN = Math.round(.4 * fps);
      for (let k = 1; k <= fadeN; k++) { card('title', 1 - ease(k / fadeN)); await emit(); }
    }
    const n = Math.round((to - from) * fps);
    for (let k = 0; k <= n; k++) {
      __stage.seek(from + k / fps);
      o.globalAlpha = 1; o.fillStyle = C.paper; o.fillRect(0, 0, W, H); o.drawImage(cv, 0, 0);
      await emit();
    }
    if (endcard) {
      const lastFrame = copy(), fadeN = Math.round(.6 * fps), textN = Math.round(.45 * fps), holdN = Math.round(2.6 * fps);
      for (let k = 1; k <= fadeN; k++) { o.globalAlpha = 1; o.drawImage(lastFrame, 0, 0); o.globalAlpha = ease(k / fadeN); o.drawImage(blank, 0, 0); o.globalAlpha = 1; await emit(); }
      for (let k = 1; k <= textN + holdN; k++) { card('end', ease(Math.min(1, k / textN))); await emit(); }
    }
    await post('/done', String(i));
  } catch (e) { await post('/fail', String((e && e.stack) || e)); }
})();
</script>
</body>"""


class Export:
    def __init__(self, ffmpeg):
        self.ffmpeg, self.next, self.error, self.info = ffmpeg, 0, None, None
        self.done, self.lock, self.t0 = threading.Event(), threading.Lock(), time.time()
        html = (SITE / "index.html").read_text(encoding="utf-8")
        assert html.count("</head>") == 1 and html.count("</body>") == 1
        self.page = html.replace("</head>", PIN).replace("</body>", EXPORT_JS).encode()
        js = (SITE / "stage.js").read_text(encoding="utf-8")
        assert js.count(DPR_CAP) == 1, "stage.js changed: update DPR_CAP in export_video.py"
        self.stage_js = js.replace(DPR_CAP, "Math.min(devicePixelRatio || 1, 4)").encode()

    def fail(self, msg):
        self.error = msg
        self.done.set()


class Handler(http.server.SimpleHTTPRequestHandler):
    ex: Export = None

    def _send(self, body, ctype):
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/_export.html":
            self._send(self.ex.page, "text/html; charset=utf-8")
        elif path == "/stage.js":
            self._send(self.ex.stage_js, "application/javascript")
        else:
            super().do_GET()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        ex = self.ex
        with ex.lock:
            if u.path == "/frame":
                i = int(urllib.parse.parse_qs(u.query)["i"][0])
                if i != ex.next or not body.startswith(b"\x89PNG"):
                    ex.fail(f"frame {i}: expected frame {ex.next} as a PNG")
                else:
                    try:
                        ex.ffmpeg.stdin.write(body)
                    except BrokenPipeError:
                        ex.fail("ffmpeg stopped reading")
                    ex.next += 1
                    if ex.next % 600 == 0:
                        print(f"  {ex.next} frames, {ex.next / (time.time() - ex.t0):.1f} frames/s", flush=True)
            elif u.path == "/info":
                ex.info = json.loads(body)
                print("  page:", ex.info, flush=True)
            elif u.path == "/done":
                ex.done.set()
            elif u.path == "/fail":
                ex.fail(body.decode(errors="replace")[:2000])
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--fps", type=int, default=60)
    ap.add_argument("--from", dest="t_from", type=float, default=0.0)
    ap.add_argument("--to", dest="t_to", type=float, default=None, help="default: the end of the timeline")
    ap.add_argument("--no-endcard", action="store_true")
    ap.add_argument("--no-titlecard", action="store_true")
    ap.add_argument("--crf", type=int, default=18)
    ap.add_argument("--out", default=str(ROOT / "dist" / "fermat-curve-fight.mp4"))
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    # The browser's cache and the video need room while rendering; a full disk once cost a finished video.
    free = shutil.disk_usage(out.parent).free
    if free < MIN_FREE:
        print(f"only {free / 2**20:.0f} MiB free on the disk; the export needs about {MIN_FREE / 2**30:.0f} GiB", file=sys.stderr)
        return 1
    part = out.with_name(out.stem + ".part" + out.suffix)   # the old video stays until the new one is complete
    ffmpeg = subprocess.Popen(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "png",
         "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p,"
         "setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709:range=tv",
         "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-crf", str(a.crf), "-profile:v", "high",
         "-level:v", "4.2", "-g", str(2 * a.fps), "-maxrate", "20M", "-bufsize", "40M",
         "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
         "-movflags", "+faststart", "-an", str(part)], stdin=subprocess.PIPE)
    ex = Handler.ex = Export(ffmpeg)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=str(SITE)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    q = {"t": "0", "fps": a.fps, "from": a.t_from, "endcard": "0" if a.no_endcard else "1", "titlecard": "0" if a.no_titlecard else "1", "w": W, "h": H, "url": PAGE_URL}
    if a.t_to is not None:
        q["to"] = a.t_to
    url = f"http://127.0.0.1:{srv.server_address[1]}/_export.html?{urllib.parse.urlencode(q)}"
    print(f"rendering {W}x{H} at {a.fps} fps -> {out}", flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        chrome = subprocess.Popen(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--mute-audio",
             "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
             "--disable-backgrounding-occluded-windows", f"--user-data-dir={tmp}/profile",
             f"--window-size={CSS_W},{CSS_H}", f"--force-device-scale-factor={DPR}", url],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            finished = ex.done.wait(timeout=3600)
        finally:
            chrome.terminate()
            try:
                chrome.wait(timeout=20)
            except subprocess.TimeoutExpired:
                chrome.kill()
            srv.shutdown()
    if not finished or ex.error:
        ffmpeg.kill()
        ffmpeg.wait()
        part.unlink(missing_ok=True)
        print("export failed:", ex.error or "timed out", file=sys.stderr)
        return 1
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        part.unlink(missing_ok=True)
        print("ffmpeg failed", file=sys.stderr)
        return 1
    part.replace(out)
    secs = ex.next / a.fps
    print(f"wrote {out} : {ex.next} frames, {secs:.2f} s, {out.stat().st_size / 2**20:.1f} MiB, "
          f"rendered in {time.time() - ex.t0:.0f} s", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
