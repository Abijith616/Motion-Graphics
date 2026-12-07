import React, {useEffect, useState} from 'react';
import {AbsoluteFill, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {useCurrentFrame} from '../frame';
import {ANIM_FPS} from '../theme';
import CAST from '../cast.json';

/**
 * The cast, drawn straight from each character's own HTML file (public/cast/<id>.html, copied unchanged
 * from prototypes/characters by tools/sync_cast.mjs). A character shows one of its HTML cels
 * (<g data-pose="...">) at a time, exactly as drawn: no shadow, no squash, no sway, no sliding.
 * A pose change is a short crossfade: the new pose fades in over the old one.
 */
export type Who = keyof typeof CAST;
type Seq = {vb: number[]; ground: number; cx: number};
type PoseMeta = {seq: string; top: number; left: number; right: number; bottom: number};
const seqOf = (who: Who, pose: string): Seq & PoseMeta => {
  const p = (CAST[who].poses as Record<string, PoseMeta>)[pose];
  if (!p) throw new Error(`${who} has no pose "${pose}" in its HTML`);
  return {...(CAST[who].seqs as Record<string, Seq>)[p.seq], ...p};
};

/** Real-world size of each character: [reference pose, height in metres from the floor to its top]. */
const SIZE: Record<Who, [string, number]> = {
  owen: ['Relaxed / Listening', 1.78],
  maya: ['Relaxed / Holding Cup Aside', 1.66],
  buddy: ['Sitting / Tongue Out', 0.85], // golden retriever, sitting
  milo: ['Curious / Head Tilt', 0.3], // house cat, sitting
};
/** Screen px per HTML unit for a character standing where the floor scale is `ppm` px per metre. */
const unitPx = (who: Who, ppm: number) => {
  const [ref, metres] = SIZE[who];
  const s = seqOf(who, ref);
  return (ppm * metres) / (s.ground - s.top);
};

/** Crossfade length for a pose change, seconds. */
export const XFADE = 0.15;

// ---- loading the HTML (once per render tab)
type Cels = Record<string, string>;
const pending = new Map<Who, Promise<Cels>>();
const ready = new Map<Who, Cels>();
const load = (who: Who) => {
  if (!pending.has(who)) {
    pending.set(
      who,
      fetch(staticFile(CAST[who].file))
        .then((r) => {
          if (!r.ok) throw new Error(`could not load ${CAST[who].file}: ${r.status}`);
          return r.text();
        })
        .then((html) => {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          const cels: Cels = {};
          doc.querySelectorAll('g[data-pose]').forEach((g) => {
            cels[g.getAttribute('data-pose') as string] = g.innerHTML;
          });
          ready.set(who, cels);
          return cels;
        }),
    );
  }
  return pending.get(who) as Promise<Cels>;
};
const useCels = (who: Who) => {
  const [cels, setCels] = useState<Cels | null>(() => ready.get(who) ?? null);
  const [handle] = useState(() => (ready.has(who) ? null : delayRender(`cast: ${who}`)));
  useEffect(() => {
    if (handle === null) return;
    load(who)
      .then((c) => {
        setCels(c);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [who, handle]);
  return cels;
};

/** One HTML cel, its feet on (x, y). */
const Cel: React.FC<{who: Who; pose: string; markup: string; x: number; y: number; u: number; flip?: boolean; o?: number}> = ({who, pose, markup, x, y, u, flip, o = 1}) => {
  const s = seqOf(who, pose);
  const [vx, vy, vw, vh] = s.vb;
  const ax = (s.cx - vx) * u;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={s.vb.join(' ')}
      width={vw * u}
      height={vh * u}
      shapeRendering="geometricPrecision"
      style={{position: 'absolute', left: x - ax, top: y - (s.ground - vy) * u, opacity: o, overflow: 'visible', transformOrigin: `${ax}px 0`, transform: flip ? 'scaleX(-1)' : undefined}}
      dangerouslySetInnerHTML={{__html: markup}}
    />
  );
};

/** Which beat is active at time t (seconds), and the one before it. */
const active = (t: number, beats: [number, string][]) => {
  let i = 0;
  while (i + 1 < beats.length && t >= beats[i + 1][0]) i++;
  return {i, since: t - beats[i][0]};
};

/**
 * A character holding poses: `beats` is [startSeconds, HTML pose name][], sorted.
 * (x, y) is the floor point under the body's centre, `ppm` the floor scale there (px per metre),
 * so every character comes out at its true size next to the furniture.
 */
export const Cast: React.FC<{who: Who; beats: [number, string][]; x: number; y: number; ppm: number; flip?: boolean; o?: number}> = ({who, beats, x, y, ppm, flip, o = 1}) => {
  const cels = useCels(who);
  const t = useCurrentFrame() / ANIM_FPS;
  if (!cels || o <= 0) return null;
  const u = unitPx(who, ppm);
  const {i, since} = active(t, beats);
  const k = i > 0 ? Math.min(1, since / XFADE) : 1;
  const cur = beats[i][1];
  const prev = i > 0 ? beats[i - 1][1] : null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {prev && k < 1 && <Cel who={who} pose={prev} markup={cels[prev]} x={x} y={y} u={u} flip={flip} />}
      <Cel who={who} pose={cur} markup={cels[cur]} x={x} y={y} u={u} flip={flip} o={k * k * (3 - 2 * k)} />
    </div>
  );
};

/** Pose active at time t — for placing halos, bubbles and marks. */
export const poseAt = (t: number, beats: [number, string][]) => beats[active(t, beats).i][1];

/** Top-centre point of a pose's drawing, for a character placed like <Cast> (flip mirrors around x). */
export const castTop = (who: Who, pose: string, x: number, y: number, ppm: number, flip?: boolean) => {
  const s = seqOf(who, pose);
  const u = unitPx(who, ppm);
  const dx = ((s.left + s.right) / 2 - s.cx) * u;
  return {x: x + (flip ? -dx : dx), y: y - (s.ground - s.top) * u, h: (s.ground - s.top) * u};
};

/** Every pose of every character at true relative size, for checking (composition Rigs → CastSheet). */
export const CastSheet: React.FC = () => {
  const all = (Object.keys(CAST) as Who[]).flatMap((who) => Object.keys(CAST[who].poses).map((pose) => ({who, pose})));
  const ppm = 230;
  return (
    <AbsoluteFill style={{background: '#F8EED8'}}>
      {all.map(({who, pose}, i) => {
        const x = 70 + (i % 8) * 254;
        const y = 500 + Math.floor(i / 8) * 520;
        return (
          <React.Fragment key={`${who}${pose}`}>
            <div style={{position: 'absolute', left: x - 120, top: y, width: 240, borderTop: '2px solid #C9A', textAlign: 'center', font: '600 14px sans-serif', color: '#552449', paddingTop: 6}}>
              {who}: {pose}
            </div>
            <Cast who={who} beats={[[0, pose]]} x={x} y={y} ppm={ppm} />
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: 1890, top: 500 - ppm, width: 8, height: ppm, background: '#552449'}} title="1 metre" />
    </AbsoluteFill>
  );
};
