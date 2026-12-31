"""Run a seeded five-wave Star Guard match through the live browser/server path.

Requires Selenium, Chromium and ChromeDriver; run `python3 tests/starguard_fullmatch_browser.py [arcade|classic]`.
Arcade (the default) plays one squad a wave, to keep it short, and picks its upgrades with real clicks and keys.
The browser pilot is scripted, so this checks integration and completion, not human balance.
"""
import os
import random
import sys
import threading
import time

from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait

os.environ["NO_PROXY"] = os.environ["no_proxy"] = "localhost,127.0.0.1"
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402
from games.starguard import StarGuard  # noqa: E402

STYLE = sys.argv[1] if len(sys.argv) > 1 else "arcade"
if STYLE == "arcade":
    whole_wave = StarGuard.arcade_wave

    def short_wave(self, now):
        whole_wave(self, now)
        self.squads_left = 0
    StarGuard.arcade_wave = short_wave

httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
httpd.ssl_context = None
server.PORT = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.PORT}"
session = server.create_room({"name": "Pilot"})
room = server.ROOMS[session["code"]]
with room.cond:
    room.switch_game("starguard")
    room.settings.update(lives=8, style=STYLE)
    room.add_bot("hard")
    room.add_bot("hard")
    room.start()
    room.game.rng = random.Random(12)
    room.game.wave = 0
    room.game.next_wave(time.time())
    room.bump()
threading.Thread(target=server.frame_ticker, daemon=True).start()

options = webdriver.ChromeOptions()
options.binary_location = os.environ.get("CHROMIUM", "/usr/bin/chromium")
for arg in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1000,800"):
    options.add_argument(arg)
driver = None
try:
    driver = webdriver.Chrome(service=webdriver.ChromeService(os.environ.get("CHROMEDRIVER", "/usr/bin/chromedriver")),
                              options=options)
    driver.get(base)
    driver.execute_script("enter(arguments[0])", session)
    WebDriverWait(driver, 20).until(lambda d: d.execute_script("return S?.phase === 'playing' && !!document.getElementById('sgCanvas')"))
    driver.execute_script("""window.sgSeenWaves = new Set([S.starguard.wv]); window.sgInputs = 0; window.sgInputErrors = []; window.sgActionErrors = [];
      const originalFetch = window.fetch;
      window.fetch = (...args) => {
        const result = originalFetch(...args);
        if (args[0] === '/api/action') result.then(response => {
          if (!response.ok) response.clone().json().then(body => sgActionErrors.push([args[1]?.body?.replace(/"token":"[^"]*"/, ''), body.error, S?.phase, S?.starguard?.st]));
        });
        if (args[0] === '/api/input') result.then(response => {
          if (!response.ok) response.clone().json().then(body => sgInputErrors.push(body.error)).catch(() => sgInputErrors.push('bad response'));
        }).catch(() => sgInputErrors.push('network error'));
        return result;
      };
      const original = UI.starguard.fast;
      let last = 0;
      UI.starguard.fast = data => {
        original(data); sgSeenWaves.add(data.wv);
        if (S?.phase !== 'playing' || data.st !== 'fight' || performance.now() - last < 120) return;
        const me = S.starguard.me, ship = data.sh[me];
        if (!ship?.[1]) return;
        last = performance.now();
        let target = data.bo?.[0] ?? (data.al.length ? data.al.reduce((a,b) => Math.abs(a[0] - ship[0]) < Math.abs(b[0] - ship[0]) ? a : b)[0] : ship[0]);
        const danger = data.eb.map(b => { const t = (S.starguard.shipY - b[1]) / (b[3] || .62); return [b[0] + (b[2] || 0) * t, t]; })
          .find(([x,t]) => t > 0 && t < .65 && Math.abs(x - ship[0]) < .08);
        if (danger) target = ship[0] + (danger[0] < ship[0] ? .25 : -.25);
        input({x: Math.max(.035, Math.min(.965, target))}); sgInputs++;
        if (data.eb.length > 8 && ship[7]) quiet(act('bomb'));
      };""")
    started = time.monotonic()
    picks = 0

    def pick():
        """Take an upgrade on the screen: by click, then by number key, and so on."""
        open_, wave = driver.execute_script("const b = document.getElementById('sgDraft'); return [!b.hidden && !b.querySelector('.on') && S.phase === 'playing', S.starguard.wv]")
        if not open_:
            return 0
        time.sleep(0.4)   # taps in the first moment are ignored: a thumb may still be steering
        if picks % 2:
            driver.execute_script("window.dispatchEvent(new KeyboardEvent('keydown', {key: '2', bubbles: true}))")
        else:
            driver.find_elements("css selector", "#sgDraft .sg-card")[0].click()
        WebDriverWait(driver, 5, 0.05).until(lambda d: d.execute_script(
            "return !!document.querySelector('#sgDraft .sg-card.on') || S.starguard.wv > arguments[0]", wave))
        return 1

    while time.monotonic() - started < 180:
        if driver.execute_script("return S?.phase === 'over'"):
            break
        picks += pick()
        time.sleep(0.2)
    else:
        raise AssertionError("live match did not finish within 180 seconds")
    time.sleep(0.3)  # let any in-flight input response settle after the result
    result = driver.execute_script("return {history: S.history.at(-1), waves: [...sgSeenWaves], inputs: sgInputs, inputErrors: sgInputErrors, text: document.getElementById('overText').textContent}")
    assert result["inputs"] > 10, result
    assert result["history"]["game"] == "starguard" and len(result["history"]["players"]) == 3, result
    assert max(result["waves"]) == 5, result
    assert result["text"], result
    if STYLE == "arcade":
        assert picks == 4 and len(room.game.ships[0].ups) == 4, (picks, room.game.ships[0].ups)
        table = driver.execute_script("return document.getElementById('sgSummary').textContent")
        assert "Rescues" in table and "Reached wave 5 of 5" in table, table
    assert all(error == "Not right now." for error in result["inputErrors"]), result
    # An in-flight steering update can arrive after the final state and be
    # rejected because the game is over. Input is intentionally fire-and-forget.
    # A bomb pressed as the match ends is refused the same way; any other refused action is a fault.
    refused = driver.execute_script("return sgActionErrors")
    assert all('"bomb"' in (body or "") and error == "Not right now." for body, error, *_ in refused), refused
    errors = [e for e in driver.get_log("browser") if e["level"] == "SEVERE"
              and "/favicon.ico" not in e["message"]
              and not ("/api/input" in e["message"] and "400" in e["message"])
              and not (refused and "/api/action" in e["message"] and "400" in e["message"])]
    assert not errors, (errors, driver.execute_script('return sgActionErrors'))
    print(f"Star Guard full browser match OK ({STYLE}, {picks} upgrades picked): waves {result['waves']}, {result['inputs']} steering inputs, {result['text']}", flush=True)
finally:
    if driver:
        driver.quit()
    httpd.shutdown()
    httpd.server_close()
