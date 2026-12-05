import React from 'react';
import {useCurrentFrame} from '../frame';
import {pop, prog} from '../lib';
import {P, body, head} from '../theme';

/** Music note glyph (drawn, so it never depends on a font). kind: 1 = eighth, 2 = beamed pair. */
export const Note: React.FC<{size?: number; color?: string; kind?: 1 | 2}> = ({size = 60, color = P.plum, kind = 1}) =>
  kind === 1 ? (
    <svg width={size * 0.7} height={size} viewBox="0 0 70 100" style={{display: 'block', overflow: 'visible'}}>
      <ellipse cx={24} cy={80} rx={20} ry={14} transform="rotate(-22 24 80)" fill={color} />
      <rect x={38} y={8} width={8} height={74} rx={3} fill={color} />
      <path d="M44 8 C 56 18 70 26 64 50 C 62 38 54 32 44 30 Z" fill={color} />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block', overflow: 'visible'}}>
      <ellipse cx={20} cy={82} rx={18} ry={13} transform="rotate(-22 20 82)" fill={color} />
      <ellipse cx={76} cy={72} rx={18} ry={13} transform="rotate(-22 76 72)" fill={color} />
      <rect x={32} y={16} width={8} height={68} rx={3} fill={color} />
      <rect x={88} y={6} width={8} height={68} rx={3} fill={color} />
      <path d="M32 14 L96 2 L96 18 L32 30 Z" fill={color} />
    </svg>
  );

/** Equaliser bars (animated when `live`). */
export const Bars: React.FC<{n?: number; w?: number; h?: number; color?: string; live?: number; seed?: number}> = ({n = 6, w = 120, h = 60, color = P.cream, live = 0, seed = 0}) => {
  const frame = useCurrentFrame();
  const bw = (w / n) * 0.62;
  return (
    <div style={{display: 'flex', alignItems: 'flex-end', gap: (w / n) * 0.38, height: h}}>
      {new Array(n).fill(0).map((_, i) => {
        const still = 0.35 + 0.55 * Math.abs(Math.sin(i * 1.7 + seed * 2.3));
        const moving = 0.25 + 0.75 * Math.abs(Math.sin(frame / 3.2 + i * 1.3 + seed));
        const k = still + (moving - still) * live;
        return <div key={i} style={{width: bw, height: h * k, borderRadius: bw / 2, background: color}} />;
      })}
    </div>
  );
};

/**
 * One part of the song, as a card (like the sheet's sequence diagram).
 * `lit` 0..1 brightens it and makes the bars dance; `q` shows a question mark instead of notes.
 */
export const SeqCard: React.FC<{color: string; size?: number; lit?: number; q?: number; seed?: number; dim?: number}> = ({color, size = 150, lit = 0, q = 0, seed = 0, dim = 0}) => {
  const frame = useCurrentFrame();
  const w = size;
  const h = size * 1.08;
  const s = 1 + 0.08 * lit;
  return (
    <div style={{position: 'relative', width: w, height: h, transform: `scale(${s})`}}>
      {/* glow */}
      <div style={{position: 'absolute', inset: -size * 0.25, borderRadius: size * 0.4, background: `radial-gradient(circle, ${color}AA 0%, transparent 65%)`, opacity: lit * 0.9}} />
      <div style={{position: 'absolute', left: 0, top: size * 0.06, width: w, height: h, borderRadius: size * 0.16, background: P.plum, opacity: 0.28}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: size * 0.16,
          background: color,
          filter: dim ? `saturate(${1 - dim * 0.7}) brightness(${1 - dim * 0.1})` : undefined,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: size * 0.08,
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: h * 0.5, background: 'rgba(255,255,255,0.10)'}} />
        {q > 0.5 ? (
          <div style={{fontFamily: head, fontWeight: 700, fontSize: size * 0.62, color: P.cream, lineHeight: 1, transform: `rotate(${Math.sin(frame / 6) * 6}deg)`}}>?</div>
        ) : (
          <>
            <Bars n={6} w={size * 0.6} h={size * 0.26} color={P.cream} live={lit} seed={seed} />
            <div style={{display: 'flex', gap: size * 0.06}}>
              <Note size={size * 0.28} color={P.cream} kind={1} />
              <Note size={size * 0.3} color={P.cream} kind={2} />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** A path that draws itself from 0..1 progress, with an optional arrow head at the end. */
export const DrawPath: React.FC<{d: string; p: number; color?: string; width?: number; dash?: string; head?: boolean; len?: number; o?: number}> = ({
  d,
  p,
  color = P.plum,
  width = 8,
  dash,
  head: arrow = true,
  len = 2000,
  o = 1,
}) => {
  const id = 'dp' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill={color} />
        </marker>
        <mask id={id + 'm'} maskUnits="userSpaceOnUse" x={-200} y={-200} width={2320} height={1480}>
          <path d={d} fill="none" stroke="white" strokeWidth={width + 30} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        </mask>
      </defs>
      {p > 0.001 && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={dash ?? `${len * p} ${len * 2}`}
          mask={dash ? `url(#${id}m)` : undefined}
          markerEnd={arrow && p > 0.97 ? `url(#${id})` : undefined}
        />
      )}
    </svg>
  );
};

/**
 * Notes orbiting a head on a tilted ellipse (the earworm halo).
 * `speed` in turns per second; `p` 0..1 grows it in; `fall` 0..1 makes the notes drop away.
 */
export const NoteHalo: React.FC<{x: number; y: number; rx?: number; ry?: number; speed?: number; p?: number; fall?: number; tilt?: number; n?: number}> = ({
  x,
  y,
  rx = 200,
  ry = 46,
  speed = 0.35,
  p = 1,
  fall = 0,
  tilt = -8,
  n = 6,
}) => {
  const frame = useCurrentFrame();
  const colors = [P.crimson, P.mustard, P.teal, P.coral, P.plum, P.crimson];
  const turn = (frame / 30) * speed * Math.PI * 2;
  const items = new Array(n).fill(0).map((_, i) => {
    const a = turn + (i / n) * Math.PI * 2;
    const depth = Math.sin(a); // >0 = in front
    return {i, a, depth, px: Math.cos(a) * rx * p, py: Math.sin(a) * ry * p};
  });
  const ring = (front: boolean) => (
    <svg width={rx * 2 + 80} height={ry * 2 + 80} style={{position: 'absolute', left: -rx - 40, top: -ry - 40, overflow: 'visible', transform: `scale(${p})`}}>
      <path
        d={`M 40 ${ry + 40} A ${rx} ${ry} 0 0 ${front ? 0 : 1} ${rx * 2 + 40} ${ry + 40}`}
        fill="none"
        stroke={P.paper}
        strokeWidth={front ? 7 : 4}
        opacity={(front ? 0.9 : 0.45) * (1 - fall)}
        strokeLinecap="round"
      />
    </svg>
  );
  const note = (it: (typeof items)[number]) => {
    const s = 0.75 + 0.3 * (it.depth + 1) / 2;
    const drop = fall * (220 + it.i * 40);
    return (
      <div
        key={it.i}
        style={{
          position: 'absolute',
          left: it.px - 22,
          top: it.py - 52 + drop,
          transform: `scale(${s * p}) rotate(${Math.sin(it.a * 2) * 10 + fall * (it.i % 2 ? 40 : -40)}deg)`,
          opacity: (0.55 + 0.45 * (it.depth + 1) / 2) * (1 - fall),
        }}
      >
        <Note size={56} color={colors[it.i % colors.length]} kind={it.i % 2 ? 2 : 1} />
      </div>
    );
  };
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${tilt}deg)`}}>
      {ring(false)}
      {items.filter((it) => it.depth <= 0).map(note)}
      {ring(true)}
      {items.filter((it) => it.depth > 0).map(note)}
    </div>
  );
};

/** Label tag: coloured title chip with an optional sub-line. Springs in at `at`. */
export const Tag: React.FC<{x: number; y: number; at: number; title: string; sub?: string; subAt?: number; color?: string; o?: number; align?: 'left' | 'center'; size?: number}> = ({
  x,
  y,
  at,
  title,
  sub,
  subAt,
  color = P.plum,
  o = 1,
  align = 'left',
  size = 44,
}) => {
  const frame = useCurrentFrame();
  const p = pop(frame, at, 13);
  const sp = subAt === undefined ? p : prog(frame, subAt, 0.45);
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) scale(${0.6 + 0.4 * p})`,
        transformOrigin: align === 'center' ? '50% 50%' : '0% 50%',
        opacity: Math.min(1, p * 1.5) * o,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: 10,
      }}
    >
      <div style={{background: color, color: P.paper, fontFamily: head, fontWeight: 700, fontSize: size, letterSpacing: 2, padding: `${size * 0.14}px ${size * 0.45}px`, borderRadius: size * 0.22, whiteSpace: 'nowrap', boxShadow: `0 ${size * 0.12}px 0 ${P.plumDeep}40`}}>
        {title}
      </div>
      {sub && (
        <div style={{fontFamily: body, fontWeight: 800, fontSize: size * 0.72, color: P.plum, opacity: sp, transform: `translateY(${(1 - sp) * 12}px)`, whiteSpace: 'nowrap', paddingLeft: align === 'left' ? 6 : 0}}>
          {sub}
        </div>
      )}
    </div>
  );
};

/** Big poster headline: condensed cream letters with a plum drop shadow, rising word by word. */
export const Headline: React.FC<{lines: string[]; x: number; y: number; at: number; out?: number; size?: number; accent?: number; color?: string; shadow?: string; align?: 'left' | 'center'}> = ({
  lines,
  x,
  y,
  at,
  out,
  size = 150,
  accent = -1,
  color = P.paper,
  shadow = P.plum,
  align = 'left',
}) => {
  const frame = useCurrentFrame();
  const e = out === undefined ? 0 : prog(frame, out, 0.4);
  let k = 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${-e * 30}px)`, opacity: 1 - e, textAlign: align}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap', lineHeight: 0.98}}>
          {ln.split(' ').map((w, wi) => {
            const p = pop(frame, at + k++ * 0.12, 11);
            const c = li === accent ? P.mustard : color;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  marginRight: size * 0.22,
                  fontFamily: head,
                  fontWeight: 700,
                  fontSize: size,
                  letterSpacing: size * 0.01,
                  color: c,
                  textShadow: `${size * 0.035}px ${size * 0.05}px 0 ${shadow}`,
                  transform: `translateY(${(1 - p) * size * 0.5}px) scale(${0.7 + 0.3 * p})`,
                  opacity: Math.min(1, p * 1.6),
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Play triangle / replay icon. */
export const PlayIcon: React.FC<{size?: number; color?: string; replay?: boolean; spin?: number}> = ({size = 80, color = P.plum, replay, spin = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {replay && (
      <g transform={`rotate(${spin} 50 50)`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round">
        <path d="M 20 40 A 32 32 0 0 1 78 34" />
        <path d="M 80 60 A 32 32 0 0 1 22 66" />
        <path d="M 70 22 L 80 35 L 64 38" />
        <path d="M 30 78 L 20 65 L 36 62" />
      </g>
    )}
    <path d={replay ? 'M 42 36 L 64 50 L 42 64 Z' : 'M 30 18 L 82 50 L 30 82 Z'} fill={color} strokeLinejoin="round" />
  </svg>
);

/** Rounded speech bubble with a tail pointing down-left (or down-right with `right`). */
export const Bubble: React.FC<{children: React.ReactNode; color?: string; fg?: string; right?: boolean; size?: number}> = ({children, color = P.paper, fg = P.plum, right, size = 40}) => (
  <div style={{position: 'relative', display: 'inline-block'}}>
    <div style={{background: color, color: fg, fontFamily: body, fontWeight: 900, fontSize: size, padding: `${size * 0.35}px ${size * 0.6}px`, borderRadius: size * 0.7, whiteSpace: 'nowrap', boxShadow: `0 6px 0 ${P.plum}30`}}>{children}</div>
    <svg width={size} height={size * 0.8} style={{position: 'absolute', bottom: -size * 0.62, [right ? 'right' : 'left']: size * 0.7, transform: right ? 'scaleX(-1)' : undefined}}>
      <path d={`M0 0 L${size} 0 L${size * 0.1} ${size * 0.8} Z`} fill={color} />
    </svg>
  </div>
);
