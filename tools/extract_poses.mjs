// Cut every pose out of the character HTML files (prototypes/characters/*/*.html) into its own SVG
// in public/art/pose/<char>/<slug>.svg, and write src/poses.json with each pose's size and foot anchor.
//
// All poses of one sequence keep the sequence's shared frame (the HTML aligns them by hips and
// foot baseline), cropped to the union bounding box of that sequence, so swapping poses never jumps.
// usage: node tools/extract_poses.mjs
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'prototypes/characters';
const CHARS = {owen: 'Owen/Owen_Male.html', maya: 'Maya/Maya_Female.html', buddy: 'Buddy/Buddy_Dog.html', milo: 'Milo/Milo_Cat.html'};
const OUT = 'public/art/pose';
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Bounding box of a pose from its path coordinates. The traced paths use only absolute M/C/L/Z
// with no transforms, so every number pair is a point (control points sit right next to the curve).
const measure = (inners) =>
  inners.map((inner) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [, d] of inner.matchAll(/ d="([^"]+)"/g)) {
      const n = d.match(/-?[\d.]+/g).map(Number);
      for (let i = 0; i + 1 < n.length; i += 2) {
        x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
        y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
      }
    }
    return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
  });
const meta = {};

for (const [id, file] of Object.entries(CHARS)) {
  const html = fs.readFileSync(path.join(SRC, file), 'utf8');
  fs.mkdirSync(path.join(OUT, id), {recursive: true});
  // each <svg id="seq-..."> holds a set of <g data-pose> cels
  for (const m of html.matchAll(/<svg id="(seq-[^"]+)"[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)) {
    const [, seq, vb, body] = m;
    const poses = [...body.matchAll(/<g class="[^"]*" data-pose="([^"]+)">([\s\S]*?)<\/g>/g)].map(([, name, inner]) => ({name, inner}));
    const boxes = measure(poses.map((p) => p.inner));
    const pad = 4;
    const x0 = Math.min(...boxes.map((b) => b.x)) - pad;
    const y0 = Math.min(...boxes.map((b) => b.y)) - pad;
    const x1 = Math.max(...boxes.map((b) => b.x + b.w)) + pad;
    // ground = lowest foot of the poses that stand on it (median bottom, so a leap doesn't move it)
    const bottoms = boxes.map((b) => b.y + b.h).sort((a, b) => a - b);
    const ground = bottoms[Math.floor(bottoms.length / 2)];
    const y1 = Math.max(...boxes.map((b) => b.y + b.h)) + pad;
    const [vx, , vw] = vb.split(/\s+/).map(Number);
    const cx = vx + vw / 2; // horizontal anchor: the sequence's own centre line
    poses.forEach((p, i) => {
      const key = `${id}/${slug(p.name)}`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}" shape-rendering="geometricPrecision">${p.inner}</svg>\n`;
      fs.writeFileSync(path.join(OUT, `${key}.svg`), svg);
      meta[key] = {
        seq,
        name: p.name,
        w: +(x1 - x0).toFixed(1),
        h: +(y1 - y0).toFixed(1),
        ax: +((cx - x0) / (x1 - x0)).toFixed(4), // anchor x as a fraction of width
        ay: +((ground - y0) / (y1 - y0)).toFixed(4), // ground line as a fraction of height
        top: +((boxes[i].y - y0) / (ground - y0)).toFixed(4), // head top, fraction of standing height
      };
      console.log(key.padEnd(40), JSON.stringify(meta[key]));
    });
  }
}
fs.writeFileSync('src/poses.json', JSON.stringify(meta, null, 1) + '\n');
