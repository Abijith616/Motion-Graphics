"""Cut a flat-background asset sheet into separate transparent PNGs.

usage: python -I tools/cutout.py <sheet.png|jpg> <out_dir> <prefix> [threshold] [min_area]

The sheet background is a flat (slightly noisy) colour. Pixels connected to the border that are
close to the background colour become transparent (soft edge), everything else is grouped into
connected components; each component large enough becomes one PNG, upscaled 2x (Lanczos) for 4K.
Components are written left-to-right, top-to-bottom: <prefix>_0.png, <prefix>_1.png, ...
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

src, out, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
thr = float(sys.argv[4]) if len(sys.argv) > 4 else 15.0
min_area = int(sys.argv[5]) if len(sys.argv) > 5 else 4000
os.makedirs(out, exist_ok=True)

img = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = img.shape

# Smooth background model: heavy blur of the image with the foreground roughly removed.
border = np.concatenate([img[:8].reshape(-1, 3), img[-8:].reshape(-1, 3), img[:, :8].reshape(-1, 3), img[:, -8:].reshape(-1, 3)])
bg0 = np.median(border, 0)
d0 = np.linalg.norm(img - bg0, axis=2)
rough_bg = d0 < thr * 1.6
fill = img.copy()
fill[~rough_bg] = bg0
bgm = np.stack([ndi.gaussian_filter(fill[..., c], 40) for c in range(3)], 2)
dist = np.linalg.norm(img - bgm, axis=2)

# Background = pixels close to the bg model AND connected to the image border.
near = dist < thr
lab, _ = ndi.label(near)
edge_labels = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bg = np.isin(lab, edge_labels[edge_labels > 0])
# Enclosed gaps (between legs, under arms) are background only if they match it very closely.
tight, nt = ndi.label(dist < thr * 0.5)
sizes = ndi.sum(np.ones_like(dist), tight, index=np.arange(1, nt + 1))
holes = np.isin(tight, 1 + np.nonzero(sizes > 300)[0])
bg = bg | holes
fg = ~bg
fg = ndi.binary_opening(fg, iterations=1)
# fill only tiny pinholes inside the figure
small, ns = ndi.label(~fg)
ss = ndi.sum(np.ones_like(dist), small, index=np.arange(1, ns + 1))
fg = fg | np.isin(small, 1 + np.nonzero(ss < 80)[0])

# Soft alpha on the boundary band.
alpha = np.clip((dist - thr * 0.45) / (thr * 0.55), 0, 1)
band = ndi.binary_dilation(fg, iterations=2) & ~ndi.binary_erosion(fg, iterations=2)
a = np.where(fg, 1.0, 0.0)
a[band] = alpha[band] * ndi.binary_dilation(fg, iterations=2)[band]
a[ndi.binary_erosion(fg, iterations=2)] = 1.0
a = ndi.grey_erosion(a, size=(3, 3))  # drop the 1px light fringe the sheets have around every figure
a = ndi.gaussian_filter(a, 0.6) * ndi.binary_dilation(fg, iterations=3)

# Decontaminate edge colour: remove the background contribution.
aa = np.clip(a, 0.05, 1)[..., None]
col = np.clip((img - bgm * (1 - aa)) / aa, 0, 255)
col = np.where(a[..., None] > 0.98, img, col)

comp, n = ndi.label(ndi.binary_dilation(fg, iterations=6))
objs = ndi.find_objects(comp)
items = []
for i, sl in enumerate(objs):
    area = int((comp[sl] == i + 1).sum())
    if area < min_area:
        continue
    items.append((sl, i + 1))
# reading order: rows (by vertical centre, 1/3-height bins) then x
items.sort(key=lambda it: (int(((it[0][0].start + it[0][0].stop) / 2) / (h / 3)), it[0][1].start))

for k, (sl, lbl) in enumerate(items):
    ys, xs = sl
    pad = 6
    y0, y1 = max(0, ys.start - pad), min(h, ys.stop + pad)
    x0, x1 = max(0, xs.start - pad), min(w, xs.stop + pad)
    m = (comp[y0:y1, x0:x1] == lbl)
    rgba = np.dstack([col[y0:y1, x0:x1], (a[y0:y1, x0:x1] * m * 255)]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    r, g, b, al = im.split()
    rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    im = Image.merge('RGBA', (*rgb.split(), al))
    p = os.path.join(out, f'{prefix}_{k}.png')
    im.save(p, optimize=True)
    print(p, im.size, 'src box', (x0, y0, x1, y1))
