"""Two-tab Star Guard smoke test using Selenium, Chromium and ChromeDriver.

Start an isolated server on port 8892, then run:
    python3 tests/starguard_multiplayer_browser.py

The tabs clear the stored session between joins and retain separate live sessions in memory.
"""
import os

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.common.exceptions import TimeoutException

os.environ["NO_PROXY"] = os.environ["no_proxy"] = "localhost,127.0.0.1"
BASE = os.environ.get("BASE", "http://127.0.0.1:8892")
options = webdriver.ChromeOptions()
options.binary_location = os.environ.get("CHROMIUM", "/usr/bin/chromium")
for arg in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--window-size=1000,800",
            "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows"):
    options.add_argument(arg)
driver = webdriver.Chrome(service=webdriver.ChromeService(os.environ.get("CHROMEDRIVER", "/usr/bin/chromedriver")),
                          options=options)


def wait(script):
    return WebDriverWait(driver, 20, 0.1).until(lambda d: d.execute_script(script))


def monitor():
    driver.execute_script("""window.sgFrames = [];
        const previous = UI.starguard.fast;
        UI.starguard.fast = data => {
          window.sgFrames.push(data);
          if (window.sgFrames.length > 15) window.sgFrames.shift();
          previous(data);
        };""")


def enter_name(name):
    field = driver.find_element(By.ID, "name")
    field.clear()
    field.send_keys(name)


try:
    host = driver.current_window_handle
    driver.get(BASE)
    enter_name("Host")
    driver.find_element(By.ID, "createBtn").click()
    code = wait("return S?.phase === 'lobby' && S.code")

    driver.switch_to.new_window("tab")
    guest = driver.current_window_handle
    driver.get(BASE + "/manifest.webmanifest")
    driver.execute_script("localStorage.removeItem('unmask.session')")
    driver.get(BASE + "/?room=" + code)
    enter_name("Guest")
    driver.find_element(By.ID, "joinBtn").click()
    wait("return S?.phase === 'lobby'")

    driver.switch_to.window(host)
    wait("return S?.players.length === 2")
    driver.execute_script("return act('settings', {settings: {game: 'starguard'}})")
    wait("return S.gameId === 'starguard'")
    driver.execute_script("return act('settings', {settings: {lives: 8}})")
    wait("return S.settings.lives === 8")
    driver.execute_script("return act('start')")
    wait("return S?.phase === 'playing' && !!document.querySelector('#sgCanvas')")
    monitor()
    driver.switch_to.window(guest)
    wait("return S?.phase === 'playing' && !!document.querySelector('#sgCanvas')")
    monitor()
    wait("return sgFrames.at(-1)?.st === 'fight'")
    wait("""const text = document.getElementById('sgCrew').textContent;
      return S.starguard.seats.every((id, i) => text.includes(`${i + 1} · ${S.players.find(p => p.id === id).name}`));""")
    driver.execute_script("window.previousSeat = S.me.id; window.previousCanvas = document.getElementById('sgCanvas'); sgFrames.length = 0; connect()")
    wait("return S?.phase === 'playing' && S.me.id === previousSeat && document.getElementById('sgCanvas') !== previousCanvas && sgFrames.length > 0")
    assert driver.execute_script("return S.starguard.seats[S.starguard.me] === previousSeat")

    canvas = driver.find_element(By.ID, "sgCanvas")
    guest_before = driver.execute_script("return sgFrames.at(-1).sh[1][0]")
    webdriver.ActionChains(driver).move_to_element_with_offset(canvas, canvas.size["width"] * 0.35, 0).click().perform()
    try:
        wait(f"return sgFrames.some(f => f.sh[1][0] > {guest_before + 0.05})")
    except TimeoutException as exc:
        raise AssertionError(driver.execute_script("return {phase:S?.phase, me:S?.starguard?.me, latest:sgFrames.at(-1), canvas:document.getElementById('sgCanvas')?.getBoundingClientRect().toJSON() }")) from exc
    driver.switch_to.window(host)
    wait("return sgFrames.at(-1)?.st === 'fight'")
    webdriver.ActionChains(driver).key_down(Keys.ARROW_LEFT).pause(0.55).key_up(Keys.ARROW_LEFT).perform()
    wait("return sgFrames.some(f => f.sh[0][0] < .28)")
    wait("return !document.getElementById('sgBomb').disabled")
    driver.execute_script("document.getElementById('sgBomb').focus()")
    assert driver.execute_script("return document.activeElement.id") == "sgBomb"
    before = driver.execute_script("return sgFrames.at(-1).sh[0][0]")
    webdriver.ActionChains(driver).key_down(Keys.ARROW_RIGHT).pause(0.55).key_up(Keys.ARROW_RIGHT).perform()
    wait(f"return sgFrames.at(-1)?.sh[0][0] > {before + 0.08}")
    wait("return sgFrames.at(-1)?.st === 'fight' && !document.getElementById('sgBomb').disabled")
    host_bombs = driver.execute_script("return sgFrames.at(-1).sh[0][7]")
    driver.find_element(By.ID, "sgBomb").click()
    driver.switch_to.window(guest)
    wait(f"return sgFrames.some(f => f.sh[0][7] < {host_bombs})")

    driver.execute_script("return act('leave')")
    driver.switch_to.window(host)
    wait("return S?.phase === 'playing' && S.players.length === 1")
    wait("return sgFrames.at(-1)?.sh[1][1] === 0")
    errors = [entry for entry in driver.get_log("browser")
              if entry["level"] == "SEVERE" and "/favicon.ico" not in entry["message"]]
    assert not errors, errors
    print("Star Guard two-player browser smoke test OK")
finally:
    driver.quit()
