// Copy each cast character's own HTML file (prototypes/characters/<Name>/<Name>_*.html) unchanged into
// public/cast/<id>.html, where the video loads it, and write src/cast.json with the measurements needed
// to stand a character on the ground: per sequence its viewBox and foot line, per pose its head top.
// The drawings themselves are never cut or rewritten: Cast.tsx shows the HTML's own <g data-pose> cels.
// usage: node tools/sync_cast.mjs
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'prototypes/characters';
const CAST = {owen: 'Owen/Owen_Male.html', maya: 'Maya/Maya_Female.html', buddy: 'Buddy/Buddy_Dog.html', milo: 'Milo/Milo_Cat.html'};
const OUT = 'public/cast';

// The cels are plain absolute-coordinate paths (M/C/L/Z, no transforms), so every number pair is a point.
const box = (inner) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [, d] of inner.matchAll(/ d="([^"]+)"/g)) {
    const n = d.match(/-?[\d.]+/g).map(Number);
    for (let i = 0; i + 1 < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
    }
  }
  return {x0, y0, x1, y1};
};
const r1 = (v) => +v.toFixed(1);

fs.mkdirSync(OUT, {recursive: true});
const meta = {};
for (const [id, file] of Object.entries(CAST)) {
  const html = fs.readFileSync(path.join(SRC, file), 'utf8');
  fs.writeFileSync(path.join(OUT, `${id}.html`), html);
  meta[id] = {file: `cast/${id}.html`, seqs: {}, poses: {}};
  for (const m of html.matchAll(/<svg id="(seq-[^"]+)"[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)) {
    const [, seq, vb, body] = m;
    const cels = [...body.matchAll(/<g class="[^"]*" data-pose="([^"]+)">([\s\S]*?)<\/g>/g)].map(([, name, inner]) => ({name, b: box(inner)}));
    // foot line = median lowest point, so a pose with its feet off the floor (a leap) doesn't move it
    const bottoms = cels.map((c) => c.b.y1).sort((a, b) => a - b);
    const ground = bottoms[Math.floor(bottoms.length / 2)];
    const [vx, vy, vw, vh] = vb.split(/\s+/).map(Number);
    meta[id].seqs[seq] = {vb: [vx, vy, vw, vh], ground: r1(ground), cx: r1(vx + vw / 2)};
    for (const c of cels) {
      meta[id].poses[c.name] = {seq, top: r1(c.b.y0), left: r1(c.b.x0), right: r1(c.b.x1), bottom: r1(c.b.y1)};
      console.log(`${id.padEnd(6)} ${seq.padEnd(10)} ${c.name.padEnd(30)} top ${r1(c.b.y0)}  ground ${r1(ground)}`);
    }
  }
}
fs.writeFileSync('src/cast.json', JSON.stringify(meta, null, 1) + '\n');
