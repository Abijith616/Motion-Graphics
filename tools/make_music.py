"""Original music bed for the earworm video (synthesised, no samples).

usage: python -I tools/make_music.py src/timeline.json public/voiceover.wav public/music.wav

A light, catchy 2-bar hook (the "earworm") over C-G-Am-F, 100 bpm. Arranged to the story:
 - logo sting: soft bell chord
 - verse: plucked arpeggio + pad, hook enters when the "sequence" idea starts
 - loop section: hook doubled, brighter
 - "it usually fades...": everything fades out, then a resolving chord under the outro card
The bed is ducked under the voice-over (side-chain from the VO envelope) and sits ~16 LU below it.
"""
import json, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
TL = json.load(open(sys.argv[1]))
INTRO, VO_END, TAIL, FADE_AT = TL['intro'], TL['voEnd'], TL['tail'], TL['musicFadeAt']
TOTAL = INTRO + VO_END + TAIL
N = int(SR * TOTAL)
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

BPM = 100; BEAT = 60 / BPM; BAR = BEAT * 4
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)

def put(sig, t, pan=0.5, gain=1.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0: return
    s = sig[: max(0, N - i)]
    L[i:i + len(s)] += s * gain * np.cos(pan * np.pi / 2)
    R[i:i + len(s)] += s * gain * np.sin(pan * np.pi / 2)

def marimba(m, d=0.9, bright=1.0):
    t = np.arange(int(SR * d)) / SR; f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * bright * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18) + 0.12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 40)
    return x * np.minimum(1, t / 0.003)

def bell(m, d=2.5):
    t = np.arange(int(SR * d)) / SR; f = hz(m)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dc) for k, a, dc in [(1, 1, 1.6), (2.01, .4, 2.4), (3.0, .2, 3.5), (4.17, .12, 5)])
    return x * np.minimum(1, t / 0.004)

def pad(ms, d):
    t = np.arange(int(SR * d)) / SR
    x = sum(sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * t + rng.random() * 6) for dt in (-0.004, 0, 0.004)) for m in ms)
    env = np.minimum(1, t / 0.35) * np.minimum(1, (d - t) / 0.5)
    return lp(x, 1400) * env / (3 * len(ms))

def bass(m, d):
    t = np.arange(int(SR * d)) / SR
    x = np.sin(2 * np.pi * hz(m) * t) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * t)
    return x * np.minimum(1, t / 0.01) * np.exp(-t * 1.2) * np.minimum(1, (d - t) / 0.05)

def shaker(d=0.12):
    t = np.arange(int(SR * d)) / SR
    return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 45)

CHORDS = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [57, 60, 64]), (41, [57, 60, 65])]  # C G Am F
# the earworm: 2 bars, (beat offset, midi, length in beats)
HOOK = [(0, 76, 1), (1, 79, .5), (1.5, 81, .5), (2, 79, 1), (3, 76, 1),
        (4, 74, .5), (4.5, 76, .5), (5, 72, 1.5), (6.5, 74, .5), (7, 76, 1)]

# logo sting (0 .. INTRO): soft bell chord bloom
for k, m in enumerate([72, 76, 79, 84]):
    put(bell(m, 3.0), 0.35 + k * 0.07, 0.3 + 0.13 * k, 0.22)

start = INTRO
fade_t = INTRO + FADE_AT
bar = 0
t = start
while t < fade_t + 3.0:
    root, ch = CHORDS[bar % 4]
    put(pad(ch, BAR + 0.4), t, 0.5, 0.55)
    put(bass(root, BAR), t, 0.5, 0.35)
    # plucked arpeggio, 8ths
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
    for k, m in enumerate(arp):
        put(marimba(m, 0.6, 0.6), t + k * BEAT / 2, 0.25 + 0.5 * (k % 2), 0.16)
    for k in range(8):
        put(shaker(), t + k * BEAT / 2, 0.7, 0.05 if k % 2 else 0.025)
    # the hook comes in with "Repeated listening stores a song as a sequence" (~5 s into the VO)
    if t - start >= 4.6:
        if bar % 2 == 0:
            loud = 0.30 if t - start < 34 else 0.38  # brighter in the loop section
            for b, m, ln in HOOK:
                put(marimba(m, max(0.5, ln * BEAT + 0.3), 1.0), t + b * BEAT, 0.55, loud)
                if t - start >= 34:  # doubled an octave down in the loop section
                    put(marimba(m - 12, max(0.5, ln * BEAT + 0.3), 0.6), t + b * BEAT, 0.45, loud * 0.45)
    t += BAR; bar += 1

# fade: "It usually fades when something else takes up enough of your attention."
tt = np.arange(N) / SR
fade = np.clip(1 - (tt - fade_t) / 3.2, 0, 1) ** 1.6
L *= fade; R *= fade
# outro resolve under the end card
out_t = INTRO + VO_END - 0.6
put(pad([60, 64, 67, 72], TAIL + 0.6), out_t, 0.5, 0.7)
for k, m in enumerate([72, 76, 79, 84, 88]):
    put(bell(m, 3.5), out_t + 0.15 + k * 0.09, 0.2 + 0.15 * k, 0.16)
put(bass(36, TAIL), out_t, 0.5, 0.3)

# a little room
ir_t = np.arange(int(SR * 1.6)) / SR
ir = rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2); ir = lp(ir, 5000); ir /= np.abs(ir).sum() / 6
L = L + 0.22 * fftconvolve(L, ir)[:N]; R = R + 0.22 * fftconvolve(R, ir[::-1] * 0.9 + ir * 0.1)[:N]

# side-chain duck under the voice-over
raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', sys.argv[2], '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
vo = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
v = np.zeros(N); i0 = int(INTRO * SR); v[i0:i0 + len(vo)] = vo[: N - i0]
win = int(0.04 * SR)
rms = np.sqrt(np.convolve(v ** 2, np.ones(win) / win, 'same'))
on = (rms > 0.02).astype(float)
# attack 30 ms, release 350 ms
env = np.zeros(N); a, r = np.exp(-1 / (0.03 * SR)), np.exp(-1 / (0.35 * SR)); e = 0.0
for k in range(0, N, 64):
    x = on[k]
    c = a if x > e else r
    e = x + (e - x) * c ** 64
    env[k:k + 64] = e
duck = 1 - 0.45 * env  # about -5 dB while speaking
L *= duck; R *= duck

mix = np.stack([L, R], 1)
mix = np.tanh(mix / (np.abs(mix).max() + 1e-9) * 1.2) / np.tanh(1.2) * 0.9
wavfile.write(sys.argv[3], SR, (mix * 32767).astype(np.int16))
print('music', round(TOTAL, 2), 's ->', sys.argv[3])
