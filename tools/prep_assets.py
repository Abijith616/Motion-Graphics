"""Build public/art/* from the downloaded sheets in assets_src/ (run once; outputs are committed).

usage: python -I tools/prep_assets.py <project dir> <scratch dir>
 - decodes the PNG/JPEG embedded in each sheet .svg
 - cuts characters / props out with tools/cutout.py and copies the chosen ones under friendly names
 - backgrounds: removes the corner sparkle watermark, upscales 2x (Lanczos) for 4K
"""
import base64, glob, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT, TMP = sys.argv[1], sys.argv[2]
PY = sys.executable
RAW = os.path.join(TMP, 'raw'); CUT = os.path.join(TMP, 'cut')
ART = os.path.join(ROOT, 'public', 'art')
for d in (RAW, CUT, ART, ART + '/char', ART + '/prop', ART + '/bg'):
    os.makedirs(d, exist_ok=True)

for svg in glob.glob(os.path.join(ROOT, 'assets_src', '*', '*.svg')):
    m = re.search(r'base64,([^"]+)"', open(svg).read())
    name = os.path.splitext(os.path.basename(svg))[0]
    data = base64.b64decode(m.group(1))
    ext = 'jpg' if data[:2] == b'\xff\xd8' else 'png'
    open(os.path.join(RAW, f'{name}.{ext}'), 'wb').write(data)

def cut(name, thr=None):
    src = glob.glob(os.path.join(RAW, name + '.*'))[0]
    args = [PY, '-I', os.path.join(ROOT, 'tools', 'cutout.py'), src, CUT, name] + ([str(thr)] if thr else [])
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL)

for n in ['men_characters', 'men_characters_2', 'women_characters', 'kids_characters', 'pets_dogs_cats']:
    cut(n)
cut('music_props_sheet', 20)
cut('earworm_brain_diagram', 20)

PICK = {
    'char/hoodie.png': 'men_characters_2',
    'char/beard.png': 'men_characters_3',
    'char/yellow.png': 'men_characters_1',
    'char/beanie.png': 'men_characters_2_0',
    'char/apron.png': 'men_characters_2_2',
    'char/varsity.png': 'men_characters_2_3',
    'char/braid.png': 'women_characters_1',
    'char/grandma.png': 'women_characters_2',
    'char/overalls.png': 'kids_characters_0',
    'char/backpack.png': 'kids_characters_1',
    'char/bookworm.png': 'kids_characters_2',
    'char/waver.png': 'kids_characters_3',
    'char/dog.png': 'pets_dogs_cats_0',
    'char/cat.png': 'pets_dogs_cats_3',
    'prop/headphones.png': 'music_props_sheet_0',
    'prop/speaker.png': 'music_props_sheet_2',
    'prop/phone.png': 'music_props_sheet_3',
    'prop/burst.png': 'music_props_sheet_4',
    'prop/mug.png': 'music_props_sheet_6',
    'prop/book.png': 'music_props_sheet_7',
    'prop/brain.png': 'earworm_brain_diagram_0',
}
for dst, src in PICK.items():
    shutil.copy(os.path.join(CUT, src + '.png'), os.path.join(ART, dst))

# women_characters_0 holds two women (the coffee cup bridges them): split at the emptiest column.
pair = Image.open(os.path.join(CUT, 'women_characters_0.png'))
a = np.asarray(pair)[..., 3].astype(float)
w = a.shape[1]
cols = a[: int(a.shape[0] * 0.8)].sum(0)
lo, hi = int(w * 0.35), int(w * 0.6)
x = lo + int(np.argmin(cols[lo:hi]))
pair.crop((0, 0, x, pair.height)).save(os.path.join(ART, 'char/cardigan.png'))
pair.crop((x, 0, w, pair.height)).save(os.path.join(ART, 'char/coffee.png'))

def dewatermark(im):
    """Remove the small sparkle in the bottom-right corner: replace only pixels much brighter than their local median."""
    from scipy import ndimage as ndi
    arr = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w, _ = arr.shape
    x0, x1, y0, y1 = int(w * 0.87), int(w * 0.95), int(h * 0.78), int(h * 0.91)
    reg = arr[y0:y1, x0:x1]
    med = np.stack([ndi.median_filter(reg[..., c], size=81) for c in range(3)], 2)
    lum = lambda x: x @ np.array([0.3, 0.59, 0.11], np.float32)
    mask = ndi.binary_dilation((lum(reg) - lum(med)) > 6, iterations=4).astype(np.float32)
    keep = 1 - mask  # fill the masked pixels from their unmasked surroundings (normalised convolution)
    num = np.stack([ndi.gaussian_filter(reg[..., c] * keep, 7) for c in range(3)], 2)
    den = ndi.gaussian_filter(keep, 7)[..., None] + 1e-6
    soft = ndi.gaussian_filter(mask, 1.2)[..., None]
    arr[y0:y1, x0:x1] = reg * (1 - soft) + (num / den) * soft
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))

for name, dst in [('indoor_living_room_study', 'living_room'), ('outdoor_neighborhood_park', 'park'), ('music_studio_background', 'studio')]:
    im = dewatermark(Image.open(glob.glob(os.path.join(RAW, name + '.*'))[0]))
    im = im.resize((3840, round(3840 * im.height / im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 50, 2))
    im.save(os.path.join(ART, 'bg', dst + '.jpg'), quality=93)

for f in sorted(glob.glob(ART + '/**/*.*', recursive=True)):
    im = Image.open(f)
    print(os.path.relpath(f, ROOT), im.size)
