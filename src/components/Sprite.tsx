import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {useCurrentFrame} from '../frame';
import {P} from '../theme';

/** Pixel sizes of the cut-out PNGs in public/art (see tools/prep_assets.py). */
const SIZE: Record<string, [number, number]> = {
  'char/apron': [522, 1298],
  'char/backpack': [608, 1226],
  'char/beanie': [520, 1288],
  'char/beard': [520, 1284],
  'char/bookworm': [538, 1218],
  'char/braid': [520, 1270],
  'char/cardigan': [454, 1290],
  'char/cat': [446, 582],
  'char/coffee': [642, 1290],
  'char/dog': [640, 782],
  'char/grandma': [524, 1274],
  'char/hoodie': [520, 1282],
  'char/overalls': [586, 1212],
  'char/varsity': [516, 1282],
  'char/waver': [498, 808],
  'char/yellow': [522, 1268],
  'prop/book': [498, 366],
  'prop/brain': [1046, 892],
  'prop/burst': [454, 352],
  'prop/headphones': [456, 456],
  'prop/mug': [342, 476],
  'prop/phone': [372, 434],
  'prop/speaker': [456, 468],
};
export type ArtName = keyof typeof SIZE;
export const aspect = (name: string) => SIZE[name][0] / SIZE[name][1];

/**
 * A cut-out character or prop, anchored at its feet: (x, y) is the bottom-centre point.
 * `h` is the drawn height. `flip` mirrors it; `sx`/`sy` squash & stretch around the feet.
 */
export const Sprite: React.FC<{
  name: ArtName;
  x: number;
  y: number;
  h: number;
  flip?: boolean;
  o?: number;
  rot?: number;
  sx?: number;
  sy?: number;
  style?: React.CSSProperties;
}> = ({name, x, y, h, flip, o = 1, rot = 0, sx = 1, sy = 1, style}) => {
  const w = h * aspect(name);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h,
        width: w,
        height: h,
        opacity: o,
        transformOrigin: '50% 100%',
        transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * sx}, ${sy})`,
        ...style,
      }}
    >
      <Img src={staticFile(`art/${name}.png`)} style={{width: '100%', height: '100%', display: 'block'}} />
    </div>
  );
};

/**
 * Full-frame painted background with a slow camera move (scale + pan in px, interpolated by `k` 0..1).
 * `children` live in the background's own coordinates (1920x1080, before the camera move), so a
 * character placed on the floor stays on that spot of the floor while the camera drifts.
 */
export const Backdrop: React.FC<{name: 'living_room' | 'park' | 'studio'; k: number; s0?: number; s1?: number; x0?: number; x1?: number; y0?: number; y1?: number; origin?: string; children?: React.ReactNode}> = ({
  name,
  k,
  s0 = 1,
  s1 = 1.03,
  x0 = 0,
  x1 = 0,
  y0 = 0,
  y1 = 0,
  origin = '50% 50%',
  children,
}) => {
  const s = s0 + (s1 - s0) * k;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transformOrigin: origin, transform: `translate(${x0 + (x1 - x0) * k}px, ${y0 + (y1 - y0) * k}px) scale(${s})`}}>
        <Img src={staticFile(`art/bg/${name}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Floor scale of each painted background: px per metre for something standing with its feet at
 * screen y (background coordinates). Measured from the furniture in each painting
 * (living room: sofa back 0.9 m, coffee table 0.45 m, desk 0.75 m, bookcase, wall height;
 * studio: sideboard 0.75 m; park: bench 0.85 m and lamp posts, horizon at the end of the path).
 */
export const FLOOR = {
  living_room: (y: number) => (y - 438) / 1.25,
  studio: (y: number) => 360 + (y - 930) * 0.3,
  park: (y: number) => (y - 620) / 1.6,
};

// ------------------------------------------------------------------ generated vector backgrounds

/** Warm cream poster sky: slow sunburst, soft sun, layered hills and dark corner foliage. */
export const SunburstBg: React.FC<{base?: string; ray?: string; seed?: number; hills?: boolean}> = ({base = P.cream, ray = '#FFF6DF', seed = 1, hills = true}) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.04;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
        <g transform={`translate(960 1180) rotate(${rot})`}>
          {new Array(18).fill(0).map((_, i) => (
            <path key={i} d="M0 0 L -150 -2200 L 150 -2200 Z" fill={ray} opacity={0.75} transform={`rotate(${i * 20})`} />
          ))}
        </g>
        <circle cx={960} cy={1040} r={330} fill={P.peach} opacity={0.35} />
        <circle cx={960} cy={1040} r={240} fill={P.peach} opacity={0.45} />
        {hills && (
          <>
            <path d="M0 900 C 300 820 520 860 760 900 S 1300 840 1920 880 L 1920 1080 L 0 1080 Z" fill={P.mintDeep} opacity={0.75} />
            <path d="M0 970 C 400 920 700 960 1000 990 S 1600 930 1920 960 L 1920 1080 L 0 1080 Z" fill={P.teal} opacity={0.85} />
            <path d="M0 1040 C 500 1010 1400 1010 1920 1040 L 1920 1080 L 0 1080 Z" fill={P.plum} />
          </>
        )}
        {/* foreground corner foliage */}
        {[[-40, 1100, 1], [1960, 1100, -1]].map(([cx, cy, dir], j) => (
          <g key={j} transform={`translate(${cx} ${cy}) scale(${dir} 1)`}>
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} cx={40 + k * 60 + random(`fx${seed}${j}${k}`) * 30} cy={-60 - k * 45 + Math.sin(frame / 40 + k) * 3} r={110 - k * 18} fill={k % 2 ? '#013F37' : '#0B4E40'} />
            ))}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Calm "inside the mind" space: radial warmth with slow concentric ripples spreading from (cx, cy). */
export const MindBg: React.FC<{cx?: number; cy?: number; inner?: string; outer?: string; ring?: string}> = ({
  cx = 960,
  cy = 540,
  inner = '#FFF4DC',
  outer = '#F3D9A6',
  ring = '#E9C489',
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at ${cx}px ${cy}px, ${inner} 0%, ${P.cream} 40%, ${outer} 100%)`, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        {new Array(7).fill(0).map((_, i) => {
          const r = ((frame * 1.2 + i * 160) % 1120) + 120;
          const o = 0.5 * (1 - r / 1240);
          return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={ring} strokeWidth={3} opacity={o} />;
        })}
        {new Array(22).fill(0).map((_, i) => {
          const x = random(`mx${i}`) * 1920;
          const y = random(`my${i}`) * 1080;
          const s = 0.6 + random(`ms${i}`);
          return <circle key={`d${i}`} cx={x + Math.sin(frame / 50 + i) * 10} cy={y - ((frame * (0.3 + random(`mv${i}`) * 0.4)) % 60)} r={3 * s} fill={ring} opacity={0.6} />;
        })}
        {/* dark plum corners frame the shot */}
        <path d="M0 1080 L0 820 C 120 860 220 960 260 1080 Z" fill={P.plum} opacity={0.9} />
        <path d="M1920 1080 L1920 780 C 1780 840 1680 960 1640 1080 Z" fill={P.plum} opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};

/** Mint studio wall with a slanted window light, for the loop diagram. */
export const MintBg: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #CDF1DA 0%, ${P.mint} 55%, #93D3AF 100%)`, overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <path d={`M ${380 + Math.sin(frame / 90) * 20} 0 L ${900 + Math.sin(frame / 90) * 20} 0 L 1500 1080 L 820 1080 Z`} fill="#FFFFFF" opacity={0.18} />
        <path d="M 1000 0 L 1180 0 L 1780 1080 L 1600 1080 Z" fill="#FFFFFF" opacity={0.12} />
        <path d="M0 960 L1920 960 L1920 1080 L0 1080 Z" fill="#C98A4E" />
        <path d="M0 960 L1920 960 L1920 978 L0 978 Z" fill="#A86E3C" />
      </svg>
    </AbsoluteFill>
  );
};
