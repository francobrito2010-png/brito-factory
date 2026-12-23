# Convierte las capturas elegidas en las imagenes finales de las fichas (assets/img/casos).
# <id>-1.webp = portada, -2..-4 = escenas, -m1..-m3 = movil
import os, sys, tempfile
from PIL import Image
D = os.environ.get("BF_OUT") or os.path.join(tempfile.gettempdir(), "bf-capturas")
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "img", "casos"); os.makedirs(O, exist_ok=True)
# que captura va en cada hueco: portada, escena 1, 2, 3
ELEGIDAS = {"blive": "p1 p2 p3 p5", "shisha-store": "p1 p2 p3 p4", "bikefactory": "p1 p3 p4 p2", "volea": "p1 p3 p2 p4", "ritmo": "p1 p2 p3 p4", "bruma": "p1 p2 p3 p4", "albor": "p1 p2 p3 p4", "sushifactory": "p1 p3 p2 p5",
            "ribeirada": "p2 p3 p4 p1", "a-minha-avo": "p1 p2 p3 p4", "vitoria": "p1 p2 p3 p4", "rikiki": "p1 p2 p3 p5",
            "taberna": "p1 p2 p3 p5", "cork": "p1 p2 p3 p5", "nuvola": "p1 p2 p3 p5",
            "kokko": "p1 p2 p3 p5",
            "borala": "p1 p2 p3 p5",
            "mandala": "p1 p2 p3 p5"}
tot = 0
for i, sel in ELEGIDAS.items():
    if len(sys.argv) > 1 and i not in sys.argv[1:]: continue
    for k, s in enumerate(sel.split()):
        im = Image.open(f"{D}/{i}-{s}.png").convert("RGB").resize((2200, 1375), Image.LANCZOS)
        p = f"{O}/{i}-{k+1}.webp"; im.save(p, "WEBP", quality=80, method=6); tot += os.path.getsize(p)
    for k in (1, 2, 3):
        im = Image.open(f"{D}/{i}-m{k}.png").convert("RGB").resize((840, 1818), Image.LANCZOS)
        p = f"{O}/{i}-m{k}.webp"; im.save(p, "WEBP", quality=80, method=6); tot += os.path.getsize(p)
print(round(tot / 1e6, 1), "MB")
# Tarjetas del carrusel 3D en el movil: la web en su version movil, para la pantalla del telefono (<id>-3dm.webp)
for i in ELEGIDAS:
    src = f"{O}/{i}-m1.webp"
    if len(sys.argv) > 1 and i not in sys.argv[1:] or not os.path.exists(src): continue
    im = Image.open(src).convert("RGB")
    im.resize((600, 1299), Image.LANCZOS).save(f"{O}/../{i}-3dm.webp", "WEBP", quality=80, method=6)
