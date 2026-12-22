"""Shared helpers for capturing a live page in plain Chrome over CDP (Playwright's own Chrome is bot-walled
on openai.com). Start Chrome with:  tools/pov12/cdp.py launch   then connect with connect()."""
import os, subprocess, sys, time
PORT = 9333
PROFILE = os.path.expanduser("~/Library/Caches/rr-pov12-chrome")   # scratch profile, never Manvendra's real one
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def launch():
    os.makedirs(PROFILE, exist_ok=True)
    subprocess.Popen([CHROME, f"--remote-debugging-port={PORT}", f"--user-data-dir={PROFILE}", "--no-first-run",
                      "--no-default-browser-check", "--window-size=1920,1200", "--window-position=0,0", "about:blank"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(4)


def kill():
    subprocess.run(["pkill", "-f", f"remote-debugging-port={PORT}"])


def connect(p, url=None):
    b = p.chromium.connect_over_cdp(f"http://localhost:{PORT}")
    pg = b.contexts[0].pages[0]
    if url:
        r = pg.goto(url, wait_until="domcontentloaded", timeout=60000)
        pg.wait_for_timeout(6000)
        print("status", r.status if r else None, pg.title())
        try:
            pg.get_by_role("button", name="Reject non-essential").click(timeout=2500)
        except Exception:
            pass
    return b, pg


if __name__ == "__main__":
    {"launch": launch, "kill": kill}[sys.argv[1]]()
