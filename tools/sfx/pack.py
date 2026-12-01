#!/usr/bin/env python3
"""Packs a sound-effects data script (assets/sfx/sfx-data.js, assets/cutscene/cs-sfx-data.js: base64 WAV clips) into a
binary pack of FLAC clips beside it (sfx-pack.bin, cs-sfx-pack.bin). FLAC is lossless: the game hears the same samples,
from about half the download, without the browser reading a 9 MB script. js/audio/sfx.js fetches the pack and falls back
to the script when a browser cannot fetch it or cannot decode FLAC.

  python3 tools/sfx/pack.py                 packs both data scripts
  python3 tools/sfx/pack.py <in.js> <out.bin>

The pack: b'SBP1', a little-endian uint32 header length, the header (UTF-8 JSON: {"sr", "len", "clips": {key: [offset,
length]}}, offsets counted from the end of the header), then the clips one after another. tools/sfx/build_sfx.py and
tools/cutscene-audio/build.py call pack() after they write their scripts, so the two never drift apart.
"""
import base64, io, json, os, struct, sys

import soundfile as sf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DEFAULTS = [(os.path.join(ROOT, 'assets', 'sfx', 'sfx-data.js'), os.path.join(ROOT, 'assets', 'sfx', 'sfx-pack.bin')),
            (os.path.join(ROOT, 'assets', 'cutscene', 'cs-sfx-data.js'), os.path.join(ROOT, 'assets', 'cutscene', 'cs-sfx-pack.bin'))]


def pack(src, out):
    text = open(src, encoding='utf-8').read()
    data = json.loads(text[text.index('{'):text.rindex('}') + 1])
    index, blobs, at = {}, [], 0
    for key, b64 in data['clips'].items():
        samples, sr = sf.read(io.BytesIO(base64.b64decode(b64)), dtype='int16')
        buf = io.BytesIO()
        sf.write(buf, samples, sr, format='FLAC', subtype='PCM_16')
        raw = buf.getvalue()
        index[key] = [at, len(raw)]
        blobs.append(raw)
        at += len(raw)
    head = json.dumps({'sr': data.get('sr'), 'len': data.get('len', {}), 'clips': index}, separators=(',', ':')).encode('utf-8')
    with open(out, 'wb') as f:
        f.write(b'SBP1' + struct.pack('<I', len(head)) + head)
        for b in blobs: f.write(b)
    print('%d clips: %.0f KB script -> %.0f KB pack %s' % (len(index), os.path.getsize(src) / 1024, os.path.getsize(out) / 1024, out))


if __name__ == '__main__':
    if len(sys.argv) == 3: pack(sys.argv[1], sys.argv[2])
    elif len(sys.argv) == 1:
        for s, o in DEFAULTS:
            if os.path.exists(s): pack(s, o)
    else: raise SystemExit(__doc__)
