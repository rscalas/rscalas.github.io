#!/usr/bin/env python3
"""
Converte gli screenshot dei temi (assets/images/temi/*.jpg) in WebP leggeri e cancella i JPG.
  *-full     → larghezza 960 px  (scorre nella card)
  *-desktop  → larghezza 1200 px
  *-mobile   → larghezza 420 px
Uso: python3 strumenti/ottimizza_immagini.py      (richiede Pillow: pip install pillow)
"""
import glob, os
from PIL import Image

LARGHEZZE = {"full": 960, "desktop": 1200, "mobile": 420}
cartella = os.path.join(os.path.dirname(__file__), "..", "assets", "images", "temi")
for f in sorted(glob.glob(os.path.join(cartella, "*.jpg"))):
    tipo = os.path.splitext(f)[0].rsplit("-", 1)[-1]
    im = Image.open(f).convert("RGB")
    w = LARGHEZZE.get(tipo, 1200)
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    out = os.path.splitext(f)[0] + ".webp"
    im.save(out, "WEBP", quality=74, method=6)
    os.remove(f)
    print(f"{os.path.basename(out)}  {im.width}×{im.height}  {os.path.getsize(out)//1024} KB")
