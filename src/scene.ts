import React from 'react';

/** A sound effect: time (seconds), file name in public/sfx, volume. */
export type Sfx = {t: number; s: string; v?: number};

export type SceneDef = {
  /** Start time in video seconds. The scene lasts until the next one starts. */
  from: number;
  C: React.FC;
  sfx?: Sfx[];
  /** How the scene appears over the previous one. */
  enter?: 'fade' | 'iris' | 'push';
  /** Iris centre (px) for enter = 'iris'. */
  ix?: number;
  iy?: number;
};

export const sx = (t: number, s: string, v = 0.18): Sfx => ({t, s, v});
