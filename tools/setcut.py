#!/usr/bin/env python3
"""setcut.py - the real start and the real end of each band loop's source song, for the show night.

A set on the night screen lasts about 9 seconds, so a band does not play songs there: it kicks in with the real
opening of its song and stops on the song's real last chord. js/audio/space.js plays <open> at SET_START (then the
seamless loop if the set outlasts it) and crossfades into <end> at SET_END.

Usage (one song at a time; keep it that way on a 16 GB machine):
    python3 -I tools/setcut.py [--raw DIR] [--styles a,b] [--limit N] [--force]

Input : assets/loops/loops-data.json (each loop's style and 'source' file) + <raw>/<style>/<source>
Output: assets/loops/<style>/<style>-NN-open.mp3, -end.mp3   (mono 22.05 kHz: it is heard through a wall)
        js/content/loopsets.js   GENERATED: SB.Content.loopsets = { '<loop file>': { open, end, openSec, endSec } }
Both clips of a song share one gain, so the ending is as loud against the opening as it is on the record; the
opening's body is matched to the loops' -16 LUFS.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import scipy.signal as ss
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import loopcut as lc  # noqa: E402  (BS.1770 loudness, soft ceiling)

SR = 22050
OPEN_S, END_S = 16.0, 6.0
LEVEL = 0.7          # libsndfile MP3 compression level: small files, it goes through a lowpass anyway
DEFAULT_RAW = lc.DEFAULT_RAW


def load_mono(path):
    y, sr = sf.read(str(path), dtype='float32', always_2d=True)
    m = y.mean(1)
    del y
    if sr != SR:
        g = np.gcd(int(sr), SR)
        m = ss.resample_poly(m, SR // g, int(sr) // g).astype(np.float32)
    return m


def env_db(m, hop):
    n = len(m) // hop
    r = np.sqrt(np.mean(m[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    return 20 * np.log10(r)


def fade(x, a, b):
    x = x.copy()
    if a > 0:
        n = min(len(x), int(a * SR)); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    if b > 0:
        n = min(len(x), int(b * SR)); x[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return x


def cut(m):
    hop = int(0.05 * SR)
    e = env_db(m, hop)
    live = e[e > -60]
    if len(live) < 20 * 20:                     # under ~20 s of sound: not worth it
        return None
    uq = np.percentile(live, 75)
    loud = np.nonzero(e >= uq - 9)[0]
    sound = np.nonzero(e >= uq - 35)[0]
    t_loud, t_first, t_last = loud[0] * hop, sound[0] * hop, (sound[-1] + 1) * hop
    if t_loud - t_first < 6 * SR:               # a short intro: start where the song starts
        s, fin = t_first, 0.015
    else:                                       # a long quiet intro (a sample, feedback): start where the band comes in
        s, fin = max(t_first, t_loud - int(0.75 * SR)), 0.25
    o = m[s:s + int(OPEN_S * SR)]
    end_e = min(len(m), t_last + int(0.3 * SR))
    end_s = max(s + len(o), end_e - int(END_S * SR))
    en = m[end_s:end_e]
    if len(en) < 2 * SR:
        return None
    return fade(o, fin, 1.0), fade(en, 0.4, 0.6), m[s:end_e]


def write(x, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(path), x, SR, format='MP3', bitrate_mode='VARIABLE', compression_level=LEVEL)
    return round(len(x) / SR, 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--raw', default=DEFAULT_RAW)
    ap.add_argument('--styles', default='')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    raw = Path(a.raw)
    data = json.load(open(ROOT / 'assets' / 'loops' / 'loops-data.json'))
    out_js = ROOT / 'js' / 'content' / 'loopsets.js'
    sets = {}
    if out_js.exists() and not a.force:
        txt = out_js.read_text()
        sets = json.loads(txt[txt.index('=') + 1:].strip().rstrip(';'))
    want = set(s for s in a.styles.split(',') if s)
    done = 0
    for style, loops in data.items():
        if want and style not in want:
            continue
        for L in loops:
            key = L['file']
            if key in sets and not a.force:
                continue
            src = raw / style / L.get('source', '')
            if not L.get('source') or not src.exists():
                print('skip (no source)', key); continue
            m = load_mono(src)
            c = cut(m)
            if not c:
                print('skip (too short)', key); continue
            o, en, body = c
            g = 10 ** ((lc.TARGET_LUFS - lc.lufs(body[:, None], SR)) / 20)
            o = np.clip(lc.soft_ceiling(o * g), -0.95, 0.95).astype(np.float32)
            en = np.clip(lc.soft_ceiling(en * g), -0.95, 0.95).astype(np.float32)
            stem = key[:-4]
            sets[key] = {'open': stem + '-open.mp3', 'end': stem + '-end.mp3',
                         'openSec': write(o, ROOT / 'assets' / 'loops' / (stem + '-open.mp3')),
                         'endSec': write(en, ROOT / 'assets' / 'loops' / (stem + '-end.mp3'))}
            print('ok', key, sets[key]['openSec'], sets[key]['endSec'], flush=True)
            del m, o, en, body
            done += 1
            if a.limit and done >= a.limit:
                break
        if a.limit and done >= a.limit:
            break
    out_js.write_text('/* GENERATED by tools/setcut.py: the real opening and ending of each loop\'s source song (show night). '
                      'Do not edit by hand. */\nSB.Content.loopsets = ' + json.dumps(sets, sort_keys=True) + ';\n')
    print('wrote', len(sets), 'sets')


if __name__ == '__main__':
    main()
