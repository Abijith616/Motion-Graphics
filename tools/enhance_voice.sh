#!/usr/bin/env bash
# Voice-over clean-up + loudness: tools/enhance_voice.sh "<in.mp3>" public/voiceover.wav
# Chain: rumble cut, light denoise, mud cut, presence + air, de-ess, gentle compression, then a
# two-pass EBU R128 loudnorm to -15 LUFS / -1.5 dBTP. The final mix is mastered to -14 LUFS in CI.
set -euo pipefail
IN="$1"; OUT="$2"
CHAIN="highpass=f=75,afftdn=nf=-28:nr=8,equalizer=f=220:t=q:w=1.0:g=-2.5,equalizer=f=3200:t=q:w=1.2:g=3,highshelf=f=9000:g=2.5,deesser=i=0.35,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=3dB"
M=$(ffmpeg -hide_banner -nostats -i "$IN" -af "$CHAIN,loudnorm=I=-15:TP=-1.5:LRA=7:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | grep "\"$1\"" | sed -E 's/.*: "([^"]+)".*/\1/'; }
ffmpeg -hide_banner -y -i "$IN" -af "$CHAIN,loudnorm=I=-15:TP=-1.5:LRA=7:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -ac 1 -c:a pcm_s16le "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
