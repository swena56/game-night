"""Exercise the last boss and co-op results in two browser sessions.

Run `python3 tests/starguard_result_browser.py` with Selenium, Chromium and
ChromeDriver installed. An in-process HTTP server and room are isolated to this test.
"""
import os
import sys
import threading
import time

from selenium import webdriver
from selenium.webdriver.support.ui import WebDriverWait

os.environ["NO_PROXY"] = os.environ["no_proxy"] = "localhost,127.0.0.1"
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import server  # noqa: E402

httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
httpd.ssl_context = None
server.PORT = httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.PORT}"

host = server.create_room({"name": "Host"})
guest = server.join_room({"code": host["code"], "name": "Guest"})
room = server.ROOMS[host["code"]]
with room.cond:
    room.switch_game("starguard")
    room.settings["style"] = "classic"   # its endings are arranged by hand; starguard_arcade.py has Arcade's
    room.start()
    room.bump()

options = webdriver.ChromeOptions()
options.binary_location = os.environ.get("CHROMIUM", "/usr/bin/chromium")
for arg in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1000,800",
            "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows"):
    options.add_argument(arg)
driver = None
try:
    driver = webdriver.Chrome(service=webdriver.ChromeService(os.environ.get("CHROMEDRIVER", "/usr/bin/chromedriver")),
                              options=options)

    def wait(script):
        return WebDriverWait(driver, 20, 0.1).until(lambda d: d.execute_script(script))

    def connect(session):
        driver.get(base)
        driver.execute_script("enter(arguments[0])", session)
        wait("return S?.phase === 'playing' && !!document.querySelector('#sgCanvas')")

    first = driver.current_window_handle
    connect(host)
    driver.switch_to.new_window("tab")
    second = driver.current_window_handle
    connect(guest)

    # Arrange the last boss at one hit point, then resolve a real shot and wave
    # clear through the normal simulation. The test does not wait through five
    # random waves, and both browsers still receive the real result via SSE.
    with room.cond:
        game = room.game
        game.wave = game.s["waves"]
        game.stage = "fight"
        game.aliens = []
        game.boss = {"x": 0.5, "y": 0.28, "hp": 40, "max": 80, "dir": 1, "phase": 0.0, "rage": True}
        game.alien_fire = time.time() + 30
        game.ebul = []
        game.ships[0].score = 100
        game.ships[1].score = 200
        room.bump()
    for handle in (first, second):
        driver.switch_to.window(handle)
        wait("return document.getElementById('sgStatus')?.textContent.includes('Enraged boss 50%')")
    with room.cond:
        game.boss["hp"] = 1
        game.pbul = [[0.5, 0.28, 1, 0.0, 1]]
        game.fight(0.01, time.time())
        room.bump()
    assert room.phase == "over" and room.winner == guest["pid"]

    for handle, session in ((first, host), (second, guest)):
        driver.switch_to.window(handle)
        wait("return S?.phase === 'over' && !document.getElementById('overBanner').hidden")
        result = driver.execute_script("return { text: document.getElementById('overText').textContent, "
                                       "won: document.getElementById('overBanner').classList.contains('won'), "
                                       "history: S.history.at(-1) }")
        assert "sky is saved" in result["text"].lower() and "MVP Guest" in result["text"], result
        assert result["won"] and session["pid"] in result["history"]["teamWinnerIds"], result
        assert all(p["won"] for p in result["history"]["players"]), result

    # Start a real rematch, then arrange the last remaining life to be hit.
    driver.switch_to.window(first)
    driver.execute_script("return act('rematch')")
    for handle in (first, second):
        driver.switch_to.window(handle)
        wait("return S?.phase === 'playing' && !!document.querySelector('#sgCanvas')")
    with room.cond:
        game = room.game
        game.stage = "fight"
        game.wave = 3
        game.lives = 1
        game.ships[0].invuln = 0
        game.ships[0].shield = False
        game.alien_fire = time.time() + 30
        game.ebul = [[game.ships[0].x, 1.5, 0, 0]]
        game.fight(0, time.time())
        room.bump()
    assert room.phase == "over" and room.winner is None
    for handle in (first, second):
        driver.switch_to.window(handle)
        wait("return S?.phase === 'over' && S.history.length === 2 && !document.getElementById('overBanner').hidden")
        result = driver.execute_script("return { text: document.getElementById('overText').textContent, "
                                       "won: document.getElementById('overBanner').classList.contains('won'), "
                                       "history: S.history.at(-1) }")
        assert "ran out of lives" in result["text"].lower() and "wave 3" in result["text"].lower(), result
        assert not result["won"] and all(not p["won"] for p in result["history"]["players"]), result

    driver.switch_to.window(first)
    driver.execute_script("return act('rematch')")
    for handle in (first, second):
        driver.switch_to.window(handle)
        wait("return S?.phase === 'playing' && !!document.querySelector('#sgCanvas')")
    with room.cond:
        game = room.game
        game.stage = "fight"
        game.wave = 4
        game.fy = 1.36
        game.fspeed = 0
        game.alien_fire = time.time() + 30
        game.fight(0, time.time())
        room.bump()
    assert room.phase == "over" and room.winner is None
    for handle in (first, second):
        driver.switch_to.window(handle)
        wait("return S?.phase === 'over' && S.history.length === 3 && !document.getElementById('overBanner').hidden")
        result = driver.execute_script("return { text: document.getElementById('overText').textContent, "
                                       "won: document.getElementById('overBanner').classList.contains('won') }")
        assert "aliens broke through" in result["text"].lower() and "wave 4" in result["text"].lower(), result
        assert not result["won"], result
    errors = [e for e in driver.get_log("browser") if e["level"] == "SEVERE" and "/favicon.ico" not in e["message"]]
    assert not errors, errors
    print("Star Guard co-op victory and defeat browser test OK")
finally:
    if driver:
        driver.quit()
    httpd.shutdown()
    httpd.server_close()
