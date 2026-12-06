import React from 'react';
import {AbsoluteFill, Img, spring, staticFile} from 'remotion';
import {useCurrentFrame} from '../frame';
import {f} from '../lib';
import {ANIM_FPS} from '../theme';
import POSES from '../poses.json';
import {Shadow} from './Sprite';

/**
 * Vector pose cels for the cast, cut from prototypes/characters/* by tools/extract_poses.mjs.
 * Explainer-style acting: a character holds one clear pose, then pops into the next one.
 */
export type PoseKey = keyof typeof POSES;
type Meta = {w: number; h: number; ax: number; ay: number; top: number};
const meta = (k: PoseKey) => POSES[k] as Meta;

/** Standing height (ground to the top of the frame) of each character's main sequence, in SVG units. */
const REF: Record<string, number> = {owen: meta('owen/relaxed-listening').h * meta('owen/relaxed-listening').ay};
const refH = (k: PoseKey) => {
  const c = k.split('/')[0];
  if (!REF[c]) REF[c] = meta(k).h * meta(k).ay;
  return REF[c];
};

/**
 * One pose, anchored at its feet: (x, y) is the ground point under the body centre.
 * `h` is the character's drawn height in px (the same for every pose of that character).
 */
export const Pose: React.FC<{
  k: PoseKey;
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  o?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  shadow?: number;
}> = ({k, x, y, h, flip, o = 1, rot = 0, sx = 1, sy = 1, shadow = 0}) => {
  const m = meta(k);
  const s = h / refH(k); // px per SVG unit
  const W = m.w * s;
  const H = m.h * s;
  const ax = flip ? 1 - m.ax : m.ax;
  return (
    <>
      {shadow > 0 && <Shadow x={x} y={y} w={W * 0.62} o={shadow} />}
      <div
        style={{
          position: 'absolute',
          left: x - W * ax,
          top: y - H * m.ay,
          width: W,
          height: H,
          opacity: o,
          transformOrigin: `${ax * 100}% ${m.ay * 100}%`,
          transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx}, ${sy})`,
        }}
      >
        <Img src={staticFile(`art/pose/${k}.svg`)} style={{width: '100%', height: '100%', display: 'block'}} />
      </div>
    </>
  );
};

/** Head-top point of a pose drawn at (x, y, h) — for halos, bubbles and "!" marks. */
export const poseHead = (k: PoseKey, x: number, y: number, h: number) => {
  const m = meta(k);
  return {x, y: y - h * (1 - m.top)};
};

/** A timeline of poses: [startSec, pose][], sorted. Returns the active pose and seconds since it began. */
export const pickPose = (t: number, beats: [number, PoseKey][]) => {
  let i = 0;
  while (i + 1 < beats.length && t >= beats[i + 1][0]) i++;
  return {k: beats[i][1], since: t - beats[i][0], first: i === 0};
};

/**
 * A character acting through a list of poses. Every change pops: a quick squash and stretch around
 * the feet, so a pose swap reads as a deliberate gesture instead of a cut. Adds gentle breathing.
 */
export const Actor: React.FC<{
  beats: [number, PoseKey][];
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  o?: number;
  rot?: number;
  breathe?: number;
  shadow?: number;
  phase?: number;
}> = ({beats, x, y, h, flip, o, rot = 0, breathe = 1, shadow = 0.3, phase = 0}) => {
  const frame = useCurrentFrame();
  const t = frame / ANIM_FPS;
  const {k, since, first} = pickPose(t, beats);
  const sp = first ? 1 : spring({frame: f(since), fps: ANIM_FPS, config: {damping: 9, mass: 0.5, stiffness: 160}});
  const squash = first ? 0 : (1 - sp) * 0.09; // stretch up on the swap, settle with a small overshoot
  const b = Math.sin(t * 2.1 + phase) * 0.007 * breathe;
  return <Pose k={k} x={x} y={y} h={h} flip={flip} o={o} rot={rot} sy={1 + squash + b} sx={1 - squash * 0.6 - b * 0.5} shadow={shadow} />;
};

/** Every pose on one card, for checking the cut-outs (composition Rigs → PoseSheet). */
export const PoseSheet: React.FC = () => {
  const keys = Object.keys(POSES) as PoseKey[];
  return (
    <AbsoluteFill style={{background: '#F8EED8'}}>
      {keys.map((k, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const x = 130 + col * 237;
        const y = 500 + row * 520;
        const h = k.startsWith('buddy') ? 260 : k.startsWith('milo') ? 230 : 430;
        return (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: x - 115, top: y, width: 230, borderTop: '2px solid #C9A', textAlign: 'center', font: '600 15px sans-serif', color: '#552449', paddingTop: 6}}>{k}</div>
            <Pose k={k} x={x} y={y} h={h} shadow={0.3} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
