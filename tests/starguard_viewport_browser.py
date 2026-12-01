"""Star Guard phone layout smoke test; run with BASE pointing at a test server.

    BASE=http://127.0.0.1:8892 python3 tests/starguard_viewport_browser.py

Requires Selenium, Chromium and ChromeDriver.
"""
import os
import time

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

os.environ["NO_PROXY"] = os.environ["no_proxy"] = "localhost,127.0.0.1"
base = os.environ.get("BASE", "http://127.0.0.1:8892")
options = webdriver.ChromeOptions()
options.binary_location = os.environ.get("CHROMIUM", "/usr/bin/chromium")
for arg in ("--headless=new", "--no-sandbox", "--disable-dev-shm-usage"):
    options.add_argument(arg)
driver = webdriver.Chrome(service=webdriver.ChromeService(os.environ.get("CHROMEDRIVER", "/usr/bin/chromedriver")),
                          options=options)


def viewport(width, height):
    driver.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {
        "width": width, "height": height, "deviceScaleFactor": 1, "mobile": True,
    })


def wait(script):
    return WebDriverWait(driver, 20, 0.1).until(lambda d: d.execute_script(script))


def dimensions():
    return driver.execute_script("""const c = document.getElementById('sgCanvas').getBoundingClientRect();
        const b = document.getElementById('sgBomb').getBoundingClientRect();
        return {top: c.top, bottom: c.bottom, width: c.width, canvasRight: c.right, bombLeft: b.left, bombBottom: b.bottom,
                bombHeight: b.height, screen: innerHeight, overflow: document.documentElement.scrollWidth - innerWidth};""")


try:
    viewport(320, 568)
    driver.get(base)
    driver.find_element(By.ID, "createBtn").click()
    wait("return S?.phase === 'lobby'")
    driver.execute_script("return act('settings', {settings: {game: 'starguard'}})")
    wait("return S?.gameId === 'starguard'")
    driver.execute_script("return act('start')")
    wait("return S?.phase === 'playing' && !!document.getElementById('sgCanvas') && !!document.getElementById('tipCard')")
    for width, height in ((320, 568), (568, 320), (390, 844)):
        viewport(width, height)
        time.sleep(0.3)  # allow ResizeObserver to settle after device rotation
        size = dimensions()
        assert size["bottom"] <= size["screen"] + 1, (width, height, size)
        assert size["bombBottom"] <= size["screen"] and size["bombHeight"] <= 50, (width, height, size)
        assert size["overflow"] <= 0, (width, height, size)
        if width > height:
            assert size["width"] >= 100 and size["bombLeft"] >= size["canvasRight"], (width, height, size)

    viewport(320, 568)
    time.sleep(0.3)
    before = dimensions()["width"]
    driver.find_element(By.CSS_SELECTOR, "#tipCard .tip-btns .primary").click()
    WebDriverWait(driver, 5, 0.1).until(lambda _: dimensions()["width"] > before + 10)
    assert dimensions()["bottom"] <= dimensions()["screen"] + 1
    errors = [e for e in driver.get_log("browser") if e["level"] == "SEVERE" and "/favicon.ico" not in e["message"]]
    assert not errors, errors
    print("Star Guard phone viewport test OK")
finally:
    driver.quit()
