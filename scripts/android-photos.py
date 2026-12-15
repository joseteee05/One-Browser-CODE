"""Install the Android build and capture the five requested screens."""
from pathlib import Path
import re
import subprocess
import sys
import time
from xml.etree import ElementTree

apk = Path(sys.argv[1])
output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
package = "com.ione.onebrowser"


def adb(*args, raw=False):
    return subprocess.check_output(["adb", *args], text=not raw, timeout=30)


def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/one-layout.xml")
    return ElementTree.fromstring(adb("shell", "cat", "/sdcard/one-layout.xml")).iter("node")


def locate(title):
    for _ in range(7):
        for node in nodes():
            if title in (node.get("text"), node.get("content-desc")):
                bounds = list(map(int, re.findall(r"\d+", node.get("bounds", ""))))
                if len(bounds) == 4:
                    return str((bounds[0] + bounds[2]) // 2), str((bounds[1] + bounds[3]) // 2)
        time.sleep(0.5)
    raise RuntimeError(f"No se encontró {title!r}")


def tap(title):
    adb("shell", "input", "tap", *locate(title))


def photo(filename, label):
    locate(label)
    time.sleep(0.3)
    (output / (filename + ".png")).write_bytes(adb("exec-out", "screencap", "-p", raw=True))


adb("install", "-r", str(apk))
adb("shell", "am", "start", "-n", package + "/.BrowserActivity")
photo("01-inicio", "Accesos rápidos")
tap("Pestañas")
photo("02-pestanas", "Nueva pestaña")
tap("Menú")
tap("Perfiles")
photo("03-perfiles", "Perfiles")
tap("Menú")
tap("Descargas")
photo("04-descargas", "Descargas")
tap("Menú")
tap("Ajustes")
photo("05-ajustes", "Ajustes")
