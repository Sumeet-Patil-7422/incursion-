from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
here = Path(__file__).parent
def font(n):
    try: return ImageFont.truetype("DejaVuSans-Bold.ttf", n)
    except OSError: return ImageFont.load_default(n)
for name, product, batch, exp in [("1_match","Demomol Paracetamol Tablets 500 mg","DM2041","08/2027"),
    ("2_near","Demomol Paracetamol Tablets 500 mg","DM2047","08/2027"),
    ("3_not_listed","Samplezine Cetirizine Tablets 10 mg","SZ5530","11/2027")]:
    im = Image.new("RGB", (1100, 500), "white"); d = ImageDraw.Draw(im)
    for y, t, s in [(40,"DEMO / SYNTHETIC PACK",32),(130,product,40),(240,"Batch No: "+batch,54),(340,"EXP: "+exp,54)]:
        d.text((50, y), t, fill="black", font=font(s))
    im.save(here / f"{name}.png")
