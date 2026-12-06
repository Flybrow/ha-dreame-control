"""Génère l'icône de l'intégration (custom_components/dreame_control/brand).

Dessin original : robot aspirateur vu de dessus, avec son tracé de nettoyage.
Usage : python scripts/make_brand.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "custom_components" / "dreame_control" / "brand"
BLUE = (3, 169, 244, 255)  # couleur principale de Home Assistant
DARK = (17, 82, 147, 255)
WHITE = (255, 255, 255, 255)


def icon(size: int) -> Image.Image:
    k = 4  # sur-échantillonnage pour des bords lisses
    s = size * k
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = s * 0.04
    # Corps du robot
    d.ellipse([pad, pad, s - pad, s - pad], fill=BLUE)
    # Pare-chocs avant
    d.arc([pad + s * 0.06, pad + s * 0.06, s - pad - s * 0.06, s - pad - s * 0.06], 200, 340, fill=WHITE, width=int(s * 0.045))
    # Tourelle lidar
    c = s / 2
    r = s * 0.13
    d.ellipse([c - r, c - r * 1.9, c + r, c - r * 0.0], fill=WHITE)
    d.ellipse([c - r * 0.45, c - r * 1.4, c + r * 0.45, c - r * 0.5], fill=DARK)
    # Tracé de nettoyage (allers-retours) dans la partie basse
    w = int(s * 0.035)
    y0, y1 = c + s * 0.08, c + s * 0.30
    xs = [c - s * 0.22, c - s * 0.11, c, c + s * 0.11, c + s * 0.22]
    pts = []
    for i, x in enumerate(xs):
        pts += [(x, y0), (x, y1)] if i % 2 == 0 else [(x, y1), (x, y0)]
    d.line(pts, fill=WHITE, width=w, joint="curve")
    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    icon(256).save(OUT / "icon.png")
    icon(512).save(OUT / "icon@2x.png")
    print("icône générée dans", OUT)
