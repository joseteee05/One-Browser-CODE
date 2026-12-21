"""Install the APK, check browsing and preferences, and capture Android views."""
from argparse import ArgumentParser
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import subprocess
import threading
import time
from xml.etree import ElementTree

parser = ArgumentParser()
parser.add_argument("apk")
parser.add_argument("output", type=Path)
parser.add_argument("previous_apk", nargs="?")
parser.add_argument("--setup", action="store_true", help="Test the first-launch assistant before the upgrade")
parser.add_argument("--avatar", action="store_true", help="Test choosing and removing a profile photo")
args = parser.parse_args()
output = args.output
output.mkdir(parents=True, exist_ok=True)
package = "com.ione.onebrowser"


def adb(*args, raw=False):
    return subprocess.check_output(["adb", *args], text=not raw, timeout=30)


class Page(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path in {"/download/cuaderno.txt", "/download/OneBrowser-fondo.jpg"}:
            name = self.path.rsplit("/", 1)[-1]
            image = name.endswith(".jpg")
            content = Path("ui/alpine.jpg").read_bytes() if image else b"Cuaderno de One Browser\n"
            self.send_response(200)
            self.send_header("Content-Type", "image/jpeg" if image else "text/plain")
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Content-Disposition", f'attachment; filename="{name}"')
            self.end_headers()
            self.wfile.write(content)
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"""<!doctype html><html lang="es"><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cuaderno abierto</title>
<style>body{background:#f8f6f1;color:#262420;margin:0;font:18px/1.6 system-ui}
main{max-width:37rem;margin:auto;padding:3rem 1.5rem} h1{font:700 3rem/1.05 Georgia,serif;}
p{margin:1rem 0 2rem} a{color:inherit;text-underline-offset:.25em}</style>
<main><h1>Cuaderno abierto</h1>
<p>Una libreta de viaje. Guarda ideas, anota lugares y descarga una copia para leerla m&aacute;s tarde.</p>
<a href="/download/cuaderno.txt">Descargar cuaderno</a><br>
<a href="/download/OneBrowser-fondo.jpg">Descargar foto</a></main></html>""")


@contextmanager
def local_page():
    with ThreadingHTTPServer(("127.0.0.1", 0), Page) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        port = server.server_port
        adb("reverse", f"tcp:{port}", f"tcp:{port}")
        try:
            yield f"http://127.0.0.1:{port}/"
        finally:
            adb("reverse", "--remove", f"tcp:{port}")
            server.shutdown()
            worker.join()


def locate(*titles, retries=10, required=True, document=False):
    destination = "/data/local/tmp/one-layout.xml"
    tree = None
    for _ in range(retries):
        adb("shell", "rm", "-f", destination)
        result = adb("shell", "uiautomator", "dump", destination)
        if "dumped" not in result:
            time.sleep(0.5)
            continue
        tree = ElementTree.fromstring(adb("shell", "cat", destination))
        for node in tree.iter("node"):
            labels = (node.get("text", ""), node.get("content-desc", ""))
            if document:
                # DocumentsUI describes the row as «name, size, date» in grid view.
                labels = tuple(re.sub(r"^\d+-", "", label.split(", ", 1)[0]) for label in labels)
            if any(label in titles for label in labels):
                bounds = list(map(int, re.findall(r"\d+", node.get("bounds", ""))))
                if len(bounds) == 4 and bounds[0] < bounds[2] and bounds[1] < bounds[3]:
                    return str((bounds[0] + bounds[2]) // 2), str((bounds[1] + bounds[3]) // 2)
        time.sleep(0.5)
    if not required:
        return None
    if tree is not None:
        print("Elementos visibles:", [(node.get("text"), node.get("content-desc"))
            for node in tree.iter("node") if node.get("text") or node.get("content-desc")], flush=True)
    print(adb("logcat", "-d", "-s", "AndroidRuntime:E")[-3000:])
    raise RuntimeError(f"No se encontró {titles!r}")


def tap(title):
    adb("shell", "input", "tap", *locate(title))


def photo(filename, label):
    locate(label)
    time.sleep(0.3)
    (output / (filename + ".png")).write_bytes(adb("exec-out", "screencap", "-p", raw=True))


def launch():
    adb("shell", "am", "force-stop", "com.google.android.apps.nexuslauncher")
    print(adb("shell", "am", "start", "-W", "-n", package + "/.BrowserActivity"), flush=True)
    adb("shell", "am", "force-stop", "com.google.android.apps.nexuslauncher")


def choose_fixture_photo():
    names = ("OneBrowser-fondo.jpg", "OneBrowser-fondo")
    position = locate(*names, retries=2, required=False, document=True)
    if not position:
        adb("shell", "input", "tap", *locate("Show roots", "Mostrar raíces", "Open from", "Abrir desde"))
        adb("shell", "input", "tap", *locate("Downloads", "Descargas"))
        position = locate(*names, document=True)
    adb("shell", "input", "tap", *position)


adb("shell", "settings", "put", "global", "hide_error_dialogs", "1")
adb("shell", "input", "keyevent", "KEYCODE_WAKEUP")
adb("shell", "cmd", "uimode", "night", "no")
adb("shell", "wm", "dismiss-keyguard")
if args.setup:
    adb("install", "-r", args.apk)
    launch()
    photo("00-asistente", "Te damos la bienvenida a One Browser")
    tap("Tema")
    tap("Negro")
    tap("Buscador")
    tap("Google")
    tap("Guardar y empezar")
    locate("Dirección o búsqueda")
    locate("Accesos rápidos")
    adb("shell", "am", "force-stop", package)
    launch()
    photo("01-inicio-negro-reinicio", "Dirección o búsqueda")
    locate("Accesos rápidos")
    tap("Menú")
    tap("Ajustes")
    locate("Apariencia · Negro")
    tap("Asistente de configuración")
    locate("Buscador · Google")
    tap("Omitir")
    locate("Apariencia · Negro")
    adb("uninstall", package)
if args.previous_apk:
    adb("install", "-r", args.previous_apk)
adb("install", "-r", args.apk)
launch()
if args.setup and not args.previous_apk:
    skip = locate("Omitir", retries=2, required=False)
    if skip:
        adb("shell", "input", "tap", *skip)
photo("01-inicio-blanco", "Accesos rápidos")

with local_page() as address:
    tap("Dirección o búsqueda")
    adb("shell", "input", "text", address)
    adb("shell", "input", "keyevent", "KEYCODE_ENTER")
    photo("02-navegacion", "Descargar cuaderno")
    tap("Menú")
    tap("Nueva pestaña")
    tap("Pestañas")
    locate("Abrir Cuaderno abierto")
    photo("03-pestanas", "Nueva pestaña")
    tap("Menú")
    tap("Ajustes")
    tap("Apariencia")
    photo("04-apariencia", "Negro")
    tap("Negro")
    locate("Apariencia · Negro")
    tap("Inicio")
    photo("05-inicio-negro", "Accesos rápidos")
    resolution = adb("shell", "wm", "size").splitlines()[-1].split()[-1]
    width, height = map(int, resolution.split("x"))
    adb("shell", "input", "swipe", str(width // 2), str(height * 4 // 5),
        str(width // 2), str(height // 4), "420")
    photo("09-noticias", "Ver todas las noticias")
    tap("Ver todas las noticias")
    photo("10-centro-noticias", "Últimos titulares")
    tap("Volver al navegador")

    tap("Pestañas")
    tap("Abrir " + address)
    tap("Descargar cuaderno")
    time.sleep(3.0)
    tap("Menú")
    tap("Descargas")
    tap("Actualizar")
    locate("cuaderno.txt · Completada")

    tap("Volver al navegador")
    top_address = int(locate("Dirección o búsqueda")[1])
    tap("Menú")
    tap("Ajustes")
    tap("Todos los ajustes")
    photo("06-ajustes", "Visualización de sitios")
    tap("Interfaz")
    tap("Barra de direcciones arriba")
    for _ in range(3):
        tap("Volver al navegador")
    bottom_address = int(locate("Dirección o búsqueda")[1])
    assert bottom_address > top_address + 100, (top_address, bottom_address)

    tap("Descargar foto")
    tap("Menú")
    tap("Descargas")
    tap("Actualizar")
    locate("OneBrowser-fondo.jpg · Completada")
    tap("Volver al navegador")
    tap("Menú")
    tap("Ajustes")
    tap("Fondo de Inicio")
    choose_fixture_photo()
    locate("Quitar fondo de Inicio")
    tap("Inicio")
    photo("07-fondo-personalizado", "Accesos rápidos")

    if args.avatar:
        tap("Perfiles")
        tap("Añadir foto")
        choose_fixture_photo()
        photo("08-foto-de-perfil", "Quitar foto")
        adb("shell", "am", "force-stop", package)
        launch()
        tap("Perfiles")
        tap("Quitar foto")
        locate("Añadir foto")
